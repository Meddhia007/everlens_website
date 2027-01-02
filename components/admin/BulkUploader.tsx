'use client';

import React, { useState, useRef, useCallback } from 'react';
import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  Film,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  X,
  FilePlus,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/Button';
import { formatCategoryLabel, STANDARD_CATEGORY_NAMES } from '@/lib/categories';

export interface UploadQueueItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: 'photo' | 'video';
  category: string;
  progress: number;
  status: 'queued' | 'requesting_url' | 'uploading' | 'saving' | 'completed' | 'duplicate' | 'error';
  statusDetail?: string;
  uploadedBytes?: number;
  speedBps?: number;
  etaSeconds?: number;
  errorMessage?: string;
  xhr?: XMLHttpRequest;
}

interface BulkUploaderProps {
  galleryId: string;
  existingFilenames?: string[];
  onUploadComplete?: (newMediaItem: any) => void;
}

function formatBytes(bytes: number, decimals = 1) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function formatDuration(totalSeconds?: number): string | null {
  if (totalSeconds === undefined || !Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return null;
  }
  const s = Math.ceil(totalSeconds);
  if (s <= 1) return '< 1s left';
  if (s < 60) return `~${s}s left`;
  const hours = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hours > 0) {
    return mins > 0 ? `~${hours}h ${mins}m left` : `~${hours}h left`;
  }
  return secs > 0 && mins < 10 ? `~${mins}m ${secs}s left` : `~${mins}m left`;
}

function formatSpeed(bps?: number): string | null {
  if (!bps || !Number.isFinite(bps) || bps <= 0) return null;
  if (bps >= 1024 * 1024) {
    return `${(bps / (1024 * 1024)).toFixed(1)} MB/s`;
  }
  return `${Math.round(bps / 1024)} KB/s`;
}

export const BulkUploader: React.FC<BulkUploaderProps> = ({
  galleryId,
  existingFilenames = [],
  onUploadComplete,
}) => {
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [targetCategory, setTargetCategory] = useState<string>('mariage');
  const [availableCategories, setAvailableCategories] = useState<Array<{ slug: string; name: string }>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Strict 1-by-1 sequential upload queue state
  const pendingQueueRef = useRef<UploadQueueItem[]>([]);
  const isProcessingRef = useRef<boolean>(false);
  const cancelledIdsRef = useRef<Set<string>>(new Set());

  // Load custom categories from server if configured
  React.useEffect(() => {
    fetch('/api/admin/work-categories')
      .then((res) => res.json())
      .then((data) => {
        if (data?.categories && Array.isArray(data.categories)) {
          setAvailableCategories(data.categories);
        }
      })
      .catch(() => {});
  }, []);

  // Compute celebration category choices
  const categoryOptions = React.useMemo(() => {
    const list: Array<{ slug: string; label: string }> = [
      { slug: 'mariage', label: 'Mariage (Wedding Day)' },
      { slug: 'wteya', label: 'Wteya / Outia' },
      { slug: 'henna-arousa', label: 'Henna Arousa' },
      { slug: 'henna-arous', label: 'Henna Arous' },
      { slug: 'hammem', label: 'Hammem' },
      { slug: 'thour', label: 'Thour' },
      { slug: 'teaser', label: 'Teaser' },
      { slug: 'reels', label: 'Reels' },
      { slug: 'films', label: 'Films' },
      { slug: 'ceremony', label: 'Ceremony' },
      { slug: 'getting-ready', label: 'Getting Ready' },
    ];

    availableCategories.forEach((ac) => {
      if (!list.some((item) => item.slug === ac.slug)) {
        list.push({ slug: ac.slug, label: ac.name });
      }
    });

    return list;
  }, [availableCategories]);

  // Auto-detect type
  const detectMediaType = (file: File): 'photo' | 'video' => {
    if (file.type.startsWith('video/') || /\.(mp4|mov|m4v|webm|mkv|avi)$/i.test(file.name)) {
      return 'video';
    }
    return 'photo';
  };

  // Extract a lightweight poster frame from video in browser (0.5s - 1.0s)
  const extractVideoThumbnail = async (file: File): Promise<Blob | null> => {
    return new Promise((resolve) => {
      try {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.muted = true;
        video.playsInline = true;
        const objectUrl = URL.createObjectURL(file);
        video.src = objectUrl;

        video.onloadedmetadata = () => {
          video.currentTime = Math.min(1.0, (video.duration || 2) / 2);
        };

        video.onseeked = () => {
          try {
            const canvas = document.createElement('canvas');
            const maxDim = 1280;
            const w = video.videoWidth || 1280;
            const h = video.videoHeight || 720;
            const scale = Math.min(1, maxDim / Math.max(w, h));
            canvas.width = Math.round(w * scale);
            canvas.height = Math.round(h * scale);
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              canvas.toBlob(
                (blob) => {
                  URL.revokeObjectURL(objectUrl);
                  resolve(blob);
                },
                'image/jpeg',
                0.82
              );
              return;
            }
          } catch {
            // fallback
          }
          URL.revokeObjectURL(objectUrl);
          resolve(null);
        };

        video.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          resolve(null);
        };
      } catch {
        resolve(null);
      }
    });
  };

  // Shared finalization: extract video poster frame (optional) & register MediaItem in MongoDB
  const finalizeMediaRecord = useCallback(
    async (item: UploadQueueItem, r2Key: string, mediaType: 'photo' | 'video') => {
      let thumbnailR2Key: string | undefined = undefined;
      if (mediaType === 'video') {
        try {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? { ...q, status: 'saving', progress: 93, statusDetail: 'Generating preview...' }
                : q
            )
          );
          const thumbBlob = await extractVideoThumbnail(item.file);
          if (thumbBlob) {
            const thumbPresignRes = await fetch(
              `/api/admin/galleries/${galleryId}/media/presigned`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  filename: `${item.name.replace(/\.[^/.]+$/, '')}.thumb.jpg`,
                  contentType: 'image/jpeg',
                  fileSize: thumbBlob.size,
                  isThumbnail: true,
                }),
              }
            );
            if (thumbPresignRes.ok) {
              const thumbData = await thumbPresignRes.json();
              if (thumbData.uploadUrl) {
                await fetch(thumbData.uploadUrl, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'image/jpeg' },
                  body: thumbBlob,
                });
                thumbnailR2Key = thumbData.r2Key;
              }
            }
          }
        } catch (thumbErr) {
          console.warn('Video thumbnail generation skipped:', thumbErr);
        }
      }

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id ? { ...q, status: 'saving', progress: 96, statusDetail: undefined } : q
        )
      );

      try {
        const saveRes = await fetch(`/api/admin/galleries/${galleryId}/media`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            originalFilename: item.name,
            r2Key,
            thumbnailR2Key,
            type: mediaType,
            category:
              item.category || targetCategory || (mediaType === 'video' ? 'films' : 'mariage'),
            isPublicPortfolio: false,
          }),
        });

        const saveData = await saveRes.json();

        if (!saveRes.ok) {
          if (saveRes.status === 409 || saveData.duplicate) {
            setQueue((prev) =>
              prev.map((q) =>
                q.id === item.id
                  ? {
                      ...q,
                      status: 'duplicate',
                      progress: 0,
                      statusDetail: undefined,
                      errorMessage:
                        saveData.error || 'Already uploaded in this client gallery — skipped.',
                    }
                  : q
              )
            );
            return;
          }
          throw new Error(saveData.error || 'Failed to register media item in database.');
        }

        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'completed',
                  progress: 100,
                  statusDetail: undefined,
                  errorMessage: undefined,
                  xhr: undefined,
                }
              : q
          )
        );

        if (onUploadComplete && saveData.mediaItem) {
          onUploadComplete(saveData.mediaItem);
        }
      } catch (dbErr: any) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'error',
                  statusDetail: undefined,
                  errorMessage: dbErr?.message || 'Database registration failed',
                  xhr: undefined,
                }
              : q
          )
        );
      }
    },
    [galleryId, targetCategory, onUploadComplete]
  );

  // Multipart chunked direct-to-R2 upload for large files (> 50MB, supports multi-GB 4K wedding films)
  const uploadMultipartFile = useCallback(
    async (item: UploadQueueItem): Promise<void> => {
      const CHUNK_SIZE = 25 * 1024 * 1024; // 25 MB per chunk (fast, resilient, well within R2 10,000 parts)
      const SIGN_BATCH_SIZE = 15;
      const MAX_PART_RETRIES = 4;

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? { ...q, status: 'requesting_url', progress: 2, statusDetail: 'Starting chunked upload...' }
            : q
        )
      );

      let uploadId = '';
      let r2Key = '';
      let mediaType: 'photo' | 'video' = item.type;

      try {
        const createRes = await fetch(`/api/admin/galleries/${galleryId}/media/multipart`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create',
            filename: item.name,
            contentType: item.file.type || (item.type === 'video' ? 'video/mp4' : 'image/jpeg'),
            fileSize: item.size,
          }),
        });

        const createData = await createRes.json();

        if (!createRes.ok) {
          if (createRes.status === 409 || createData.duplicate) {
            setQueue((prev) =>
              prev.map((q) =>
                q.id === item.id
                  ? {
                      ...q,
                      status: 'duplicate',
                      progress: 0,
                      statusDetail: undefined,
                      errorMessage:
                        createData.error || 'Already uploaded in this client gallery — skipped.',
                    }
                  : q
              )
            );
            return;
          }
          throw new Error(createData.error || 'Failed to initiate multipart upload.');
        }

        if (createData.isMock) {
          // Local mock environment fallback: finish via standard single presigned upload
          throw new Error('FALLBACK_SINGLE_PUT');
        }

        uploadId = createData.uploadId;
        r2Key = createData.r2Key;
        mediaType = createData.type || item.type;
      } catch (err: any) {
        if (err?.message === 'FALLBACK_SINGLE_PUT') {
          throw err;
        }
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'error',
                  progress: 0,
                  statusDetail: undefined,
                  errorMessage: err?.message || 'Failed to start multipart upload',
                }
              : q
          )
        );
        return;
      }

      const abortRemote = () => {
        if (!uploadId || !r2Key) return;
        fetch(`/api/admin/galleries/${galleryId}/media/multipart`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'abort', r2Key, uploadId }),
        }).catch(() => {});
      };

      const totalParts = Math.ceil(item.size / CHUNK_SIZE);
      const uploadedParts: Array<{ PartNumber: number; ETag: string }> = [];
      let completedBytes = 0;

      // Smoothed throughput & ETA tracker across all chunks
      let lastSampleTime = Date.now();
      let lastSampleBytes = 0;
      let smoothedBps = 0;

      const uploadSinglePart = (
        partUrl: string,
        chunk: Blob,
        partNumber: number
      ): Promise<string> =>
        new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();

          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? {
                    ...q,
                    status: 'uploading',
                    statusDetail: `Part ${partNumber}/${totalParts}`,
                    xhr,
                  }
                : q
            )
          );

          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              const totalLoaded = Math.min(item.size, completedBytes + event.loaded);
              const pct = Math.min(92, 5 + Math.round((totalLoaded / item.size) * 87));

              const now = Date.now();
              const elapsedSec = (now - lastSampleTime) / 1000;
              let nextSpeed = smoothedBps;
              let nextEta: number | undefined = undefined;

              if (elapsedSec >= 0.4 && totalLoaded > lastSampleBytes) {
                const instantBps = (totalLoaded - lastSampleBytes) / elapsedSec;
                smoothedBps =
                  smoothedBps > 0 ? smoothedBps * 0.72 + instantBps * 0.28 : instantBps;
                lastSampleTime = now;
                lastSampleBytes = totalLoaded;
                nextSpeed = smoothedBps;
              }

              if (nextSpeed > 0) {
                nextEta = Math.max(0, (item.size - totalLoaded) / nextSpeed);
              }

              setQueue((prev) =>
                prev.map((q) =>
                  q.id === item.id
                    ? {
                        ...q,
                        progress: pct,
                        statusDetail: `Part ${partNumber}/${totalParts}`,
                        uploadedBytes: totalLoaded,
                        speedBps: nextSpeed > 0 ? nextSpeed : q.speedBps,
                        etaSeconds: nextEta !== undefined ? nextEta : q.etaSeconds,
                      }
                    : q
                )
              );
            }
          };

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              const etag = xhr.getResponseHeader('ETag') || xhr.getResponseHeader('etag');
              if (!etag) {
                reject(
                  new Error(
                    'Cloudflare R2 did not expose the ETag header. Please add "ETag" to ExposeHeaders in your R2 bucket CORS policy.'
                  )
                );
                return;
              }
              resolve(etag.trim());
            } else {
              reject(new Error(`Part ${partNumber} rejected (HTTP ${xhr.status}).`));
            }
          };

          xhr.onerror = () => {
            reject(new Error(`Network error uploading part ${partNumber}/${totalParts}.`));
          };

          xhr.onabort = () => {
            reject(new Error('UPLOAD_CANCELLED'));
          };

          xhr.open('PUT', partUrl);
          xhr.send(chunk);
        });

      try {
        // Process parts sequentially in fresh presigned batches (prevents URL expiry on multi-hour uploads)
        for (let batchStart = 1; batchStart <= totalParts; batchStart += SIGN_BATCH_SIZE) {
          if (cancelledIdsRef.current.has(item.id)) {
            abortRemote();
            return;
          }

          const batchEnd = Math.min(totalParts, batchStart + SIGN_BATCH_SIZE - 1);
          const partNumbers: number[] = [];
          for (let p = batchStart; p <= batchEnd; p++) partNumbers.push(p);

          const signRes = await fetch(`/api/admin/galleries/${galleryId}/media/multipart`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'sign-parts',
              r2Key,
              uploadId,
              partNumbers,
            }),
          });
          const signData = await signRes.json();
          if (!signRes.ok || !Array.isArray(signData.parts)) {
            throw new Error(signData.error || 'Failed to sign multipart chunk URLs.');
          }

          for (const signedPart of signData.parts as Array<{ partNumber: number; uploadUrl: string }>) {
            if (cancelledIdsRef.current.has(item.id)) {
              abortRemote();
              return;
            }

            const startByte = (signedPart.partNumber - 1) * CHUNK_SIZE;
            const endByte = Math.min(item.size, startByte + CHUNK_SIZE);
            const chunk = item.file.slice(startByte, endByte);

            let partEtag = '';
            let lastErr: any = null;

            for (let attempt = 1; attempt <= MAX_PART_RETRIES; attempt++) {
              if (cancelledIdsRef.current.has(item.id)) {
                abortRemote();
                return;
              }
              try {
                partEtag = await uploadSinglePart(
                  signedPart.uploadUrl,
                  chunk,
                  signedPart.partNumber
                );
                lastErr = null;
                break;
              } catch (err: any) {
                lastErr = err;
                if (
                  err?.message === 'UPLOAD_CANCELLED' ||
                  String(err?.message || '').includes('ETag')
                ) {
                  throw err;
                }
                if (attempt < MAX_PART_RETRIES) {
                  const delayMs = attempt * 1500;
                  setQueue((prev) =>
                    prev.map((q) =>
                      q.id === item.id
                        ? {
                            ...q,
                            statusDetail: `Retrying part ${signedPart.partNumber}/${totalParts} (${attempt}/${MAX_PART_RETRIES - 1})...`,
                          }
                        : q
                    )
                  );
                  await new Promise((r) => setTimeout(r, delayMs));
                }
              }
            }

            if (lastErr) {
              throw lastErr;
            }

            completedBytes += chunk.size;
            uploadedParts.push({ PartNumber: signedPart.partNumber, ETag: partEtag });
          }
        }

        if (cancelledIdsRef.current.has(item.id)) {
          abortRemote();
          return;
        }

        // Complete multipart upload on Cloudflare R2
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'saving', progress: 92, statusDetail: 'Assembling video on R2...' }
              : q
          )
        );

        const completeRes = await fetch(`/api/admin/galleries/${galleryId}/media/multipart`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'complete',
            r2Key,
            uploadId,
            parts: uploadedParts,
          }),
        });
        const completeData = await completeRes.json();
        if (!completeRes.ok) {
          throw new Error(completeData.error || 'Failed to finalize multipart upload on R2.');
        }

        await finalizeMediaRecord(item, r2Key, mediaType);
      } catch (err: any) {
        abortRemote();
        if (err?.message === 'UPLOAD_CANCELLED' || cancelledIdsRef.current.has(item.id)) {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? {
                    ...q,
                    status: 'error',
                    progress: 0,
                    statusDetail: undefined,
                    errorMessage: 'Upload cancelled',
                    xhr: undefined,
                  }
                : q
            )
          );
          return;
        }

        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'error',
                  progress: 0,
                  statusDetail: undefined,
                  errorMessage: err?.message || 'Multipart upload failed. Please retry.',
                  xhr: undefined,
                }
              : q
          )
        );
      }
    },
    [galleryId, finalizeMediaRecord]
  );

  // Perform direct-to-R2 upload (automatically uses 25MB multipart chunks for files > 50MB)
  const startFileUpload = useCallback(
    async (item: UploadQueueItem): Promise<void> => {
      if (cancelledIdsRef.current.has(item.id)) return;

      const MULTIPART_THRESHOLD = 50 * 1024 * 1024; // 50 MB
      if (item.size > MULTIPART_THRESHOLD) {
        try {
          await uploadMultipartFile(item);
          return;
        } catch (err: any) {
          if (err?.message !== 'FALLBACK_SINGLE_PUT') {
            return;
          }
          // Continue to single PUT in local mock R2 mode
        }
      }

      // 1. Request presigned PUT URL from server (for photos & clips <= 50MB)
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'requesting_url', progress: 5 } : q))
      );

      let uploadUrl = '';
      let r2Key = '';
      let mediaType: 'photo' | 'video' = item.type;

      try {
        const presignRes = await fetch(`/api/admin/galleries/${galleryId}/media/presigned`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: item.name,
            contentType: item.file.type,
            fileSize: item.size,
          }),
        });

        const presignData = await presignRes.json();

        if (!presignRes.ok) {
          if (presignRes.status === 409 || presignData.duplicate) {
            setQueue((prev) =>
              prev.map((q) =>
                q.id === item.id
                  ? {
                      ...q,
                      status: 'duplicate',
                      progress: 0,
                      errorMessage:
                        presignData.error || 'Already uploaded in this client gallery — skipped.',
                    }
                  : q
              )
            );
            return;
          }
          throw new Error(presignData.error || 'Failed to get presigned upload URL from studio server.');
        }

        uploadUrl = presignData.uploadUrl;
        r2Key = presignData.r2Key;
        mediaType = presignData.type;
      } catch (err: any) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'error',
                  progress: 0,
                  errorMessage: err?.message || 'Presign request failed',
                }
              : q
          )
        );
        return;
      }

      if (cancelledIdsRef.current.has(item.id)) return;

      // 2. Direct single-PUT upload to Cloudflare R2 (Next.js server touches 0 bytes)
      await new Promise<void>((resolve) => {
        const xhr = new XMLHttpRequest();
        let lastSampleTime = Date.now();
        let lastSampleBytes = 0;
        let smoothedBps = 0;

        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'uploading', progress: 10, uploadedBytes: 0, xhr }
              : q
          )
        );

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            // Scale progress 10% to 90% during binary transfer
            const percent = 10 + Math.round((event.loaded / event.total) * 80);

            const now = Date.now();
            const elapsedSec = (now - lastSampleTime) / 1000;
            if (elapsedSec >= 0.35 && event.loaded > lastSampleBytes) {
              const instantBps = (event.loaded - lastSampleBytes) / elapsedSec;
              smoothedBps =
                smoothedBps > 0 ? smoothedBps * 0.72 + instantBps * 0.28 : instantBps;
              lastSampleTime = now;
              lastSampleBytes = event.loaded;
            }
            const nextEta =
              smoothedBps > 0
                ? Math.max(0, (event.total - event.loaded) / smoothedBps)
                : undefined;

            setQueue((prev) =>
              prev.map((q) =>
                q.id === item.id
                  ? {
                      ...q,
                      progress: percent,
                      uploadedBytes: event.loaded,
                      speedBps: smoothedBps > 0 ? smoothedBps : q.speedBps,
                      etaSeconds: nextEta !== undefined ? nextEta : q.etaSeconds,
                    }
                  : q
              )
            );
          }
        };

        xhr.onload = async () => {
          try {
            if (xhr.status >= 200 && xhr.status < 300) {
              await finalizeMediaRecord(item, r2Key, mediaType);
            } else {
              setQueue((prev) =>
                prev.map((q) =>
                  q.id === item.id
                    ? {
                        ...q,
                        status: 'error',
                        progress: 0,
                        errorMessage: `R2 upload rejected (HTTP ${xhr.status}). Check R2 CORS / credentials.`,
                        xhr: undefined,
                      }
                    : q
                )
              );
            }
          } finally {
            resolve();
          }
        };

        xhr.onerror = () => {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? {
                    ...q,
                    status: 'error',
                    progress: 0,
                    errorMessage: 'Network error communicating with R2 endpoint. Check bucket CORS.',
                    xhr: undefined,
                  }
                : q
            )
          );
          resolve();
        };

        xhr.onabort = () => {
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? { ...q, status: 'error', progress: 0, errorMessage: 'Upload cancelled', xhr: undefined }
                : q
            )
          );
          resolve();
        };

        xhr.open('PUT', uploadUrl);
        const effectiveContentType =
          item.file.type || (item.type === 'video' ? 'video/mp4' : 'image/jpeg');
        xhr.setRequestHeader('Content-Type', effectiveContentType);
        xhr.send(item.file);
      });
    },
    [galleryId, uploadMultipartFile, finalizeMediaRecord]
  );

  // Sequential 1-by-1 queue runner: guarantees only ONE file uploads at any moment
  const processNextInQueue = useCallback(async () => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    try {
      while (pendingQueueRef.current.length > 0) {
        const nextItem = pendingQueueRef.current.shift();
        if (!nextItem || cancelledIdsRef.current.has(nextItem.id)) {
          continue;
        }
        await startFileUpload(nextItem);
      }
    } finally {
      isProcessingRef.current = false;
      // In case new files arrived right as the loop exited
      if (pendingQueueRef.current.length > 0) {
        processNextInQueue();
      }
    }
  }, [startFileUpload]);

  // Add files to queue and upload strictly one by one (skipping duplicates already in this exact gallery)
  const handleAddFiles = (files: FileList | File[]) => {
    const knownNames = new Set<string>(
      existingFilenames.map((name) => name.trim().toLowerCase())
    );
    queue.forEach((q) => {
      if (
        q.status === 'queued' ||
        q.status === 'requesting_url' ||
        q.status === 'uploading' ||
        q.status === 'saving' ||
        q.status === 'completed'
      ) {
        knownNames.add(q.name.trim().toLowerCase());
      }
    });

    const newItems: UploadQueueItem[] = [];
    const toUpload: UploadQueueItem[] = [];

    Array.from(files).forEach((file) => {
      const normalized = file.name.trim().toLowerCase();
      const baseItem: UploadQueueItem = {
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        file,
        name: file.name,
        size: file.size,
        type: detectMediaType(file),
        category: targetCategory,
        progress: 0,
        status: 'queued',
      };

      if (knownNames.has(normalized)) {
        newItems.push({
          ...baseItem,
          status: 'duplicate',
          errorMessage: 'Already uploaded in this client gallery — duplicate skipped.',
        });
      } else {
        knownNames.add(normalized);
        newItems.push(baseItem);
        toUpload.push(baseItem);
      }
    });

    setQueue((prev) => [...prev, ...newItems]);

    if (toUpload.length > 0) {
      pendingQueueRef.current.push(...toUpload);
      processNextInQueue();
    }
  };

  // Drag & Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleAddFiles(e.dataTransfer.files);
    }
  };

  // Individual retry: puts file back into the 1-by-1 sequential queue
  const handleRetry = (id: string) => {
    const item = queue.find((q) => q.id === id);
    if (!item) return;

    cancelledIdsRef.current.delete(id);
    const resetItem: UploadQueueItem = {
      ...item,
      status: 'queued',
      progress: 0,
      errorMessage: undefined,
      xhr: undefined,
    };

    setQueue((prev) => prev.map((q) => (q.id === id ? resetItem : q)));
    pendingQueueRef.current.push(resetItem);
    processNextInQueue();
  };

  // Cancel / remove from queue
  const handleRemove = (id: string) => {
    cancelledIdsRef.current.add(id);
    pendingQueueRef.current = pendingQueueRef.current.filter((q) => q.id !== id);
    setQueue((prev) => {
      const target = prev.find((q) => q.id === id);
      if (target?.xhr && target.status === 'uploading') {
        target.xhr.abort();
      }
      return prev.filter((q) => q.id !== id);
    });
  };

  const handleClearCompleted = () => {
    setQueue((prev) => prev.filter((q) => q.status !== 'completed'));
  };

  const handleClearDuplicates = () => {
    setQueue((prev) => prev.filter((q) => q.status !== 'duplicate'));
  };

  const activeCount = queue.filter(
    (q) => q.status === 'uploading' || q.status === 'requesting_url' || q.status === 'saving'
  ).length;
  const activeUploadingItem = queue.find((q) => q.status === 'uploading');
  const queuedItems = queue.filter((q) => q.status === 'queued');
  const queuedCount = queuedItems.length;
  const completedCount = queue.filter((q) => q.status === 'completed').length;
  const duplicateCount = queue.filter((q) => q.status === 'duplicate').length;
  const errorCount = queue.filter((q) => q.status === 'error').length;

  // Overall remaining ETA across current uploading file + all waiting files
  const totalQueueEtaText = (() => {
    if (!activeUploadingItem?.speedBps || activeUploadingItem.speedBps <= 0) return null;
    const currentRemainingBytes = Math.max(
      0,
      activeUploadingItem.size - (activeUploadingItem.uploadedBytes || 0)
    );
    const waitingBytes = queuedItems.reduce((sum, q) => sum + q.size, 0);
    const totalRemainingSec = (currentRemainingBytes + waitingBytes) / activeUploadingItem.speedBps;
    return formatDuration(totalRemainingSec);
  })();

  return (
    <div className="space-y-4 text-left">
      {/* 0. Celebration Category Selector */}
      <div className="p-3 sm:p-4 bg-[#111619] border border-white/[0.08] rounded-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-sans">
        <div className="flex items-center gap-2.5 flex-wrap">
          <label htmlFor="bulk-target-category" className="text-[#94A3AD] font-medium shrink-0">
            Target Celebration:
          </label>
          <select
            id="bulk-target-category"
            value={targetCategory}
            onChange={(e) => setTargetCategory(e.target.value)}
            className="bg-[#182024] border border-teal/40 rounded-xs px-3 py-1.5 text-xs text-teal font-semibold focus:outline-none focus:border-teal cursor-pointer shadow-sm"
          >
            {categoryOptions.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <p className="text-[11px] text-[#94A3AD]">
          All files dropped below will be registered under{' '}
          <span className="text-teal font-semibold">
            {formatCategoryLabel(targetCategory, availableCategories)}
          </span>
          . Duplicate filenames in this gallery are automatically skipped.
        </p>
      </div>

      {/* 1. Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xs p-8 sm:p-10 text-center cursor-pointer transition-all select-none ${
          isDragging
            ? 'border-teal bg-teal/10 shadow-[0_0_20px_rgba(1, 168, 181,0.15)]'
            : 'border-white/10 hover:border-teal/40 bg-[#111619] hover:bg-[#161D21]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleAddFiles(e.target.files);
              e.target.value = '';
            }
          }}
        />

        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-teal/10 border border-teal/20 flex items-center justify-center text-teal">
            <UploadCloud className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-medium text-[#F4F7F8]">
              Drag &amp; drop wedding photos and films here, or <span className="text-teal underline underline-offset-2">browse files</span>
            </p>
            <p className="text-[11px] font-sans text-[#94A3AD]">
              Direct R2 presigned streaming: zero server proxying. Supports RAW photos, high-res JPEGs, and multi-GB 4K videos.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Upload Progress Queue List */}
      {queue.length > 0 && (
        <div className="bg-[#111619] border border-white/[0.08] rounded-xs p-4 sm:p-5 space-y-3 shadow-xl">
          {/* Queue Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5 text-xs font-sans">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-medium text-[#F4F7F8]">
                Upload Queue ({queue.length})
              </span>
              {activeCount > 0 && (
                <span className="text-[11px] text-teal font-mono">
                  Uploading 1 by 1{queuedCount > 0 ? ` · ${queuedCount} waiting` : '...'}
                </span>
              )}
              {totalQueueEtaText && (
                <span className="text-[11px] text-[#94A3AD] font-mono inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-teal" />
                  <span>{queuedCount > 0 ? `Total ${totalQueueEtaText}` : totalQueueEtaText}</span>
                </span>
              )}
              {activeCount === 0 && queuedCount > 0 && (
                <span className="text-[11px] text-[#94A3AD] font-mono">
                  {queuedCount} waiting in queue
                </span>
              )}
              {completedCount > 0 && (
                <span className="text-[11px] text-teal/80 font-mono">
                  {completedCount} uploaded
                </span>
              )}
              {duplicateCount > 0 && (
                <span className="text-[11px] text-amber-300 font-mono">
                  {duplicateCount} {duplicateCount === 1 ? 'duplicate skipped' : 'duplicates skipped'}
                </span>
              )}
              {errorCount > 0 && (
                <span className="text-[11px] text-red-400 font-mono">
                  {errorCount} failed
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {duplicateCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearDuplicates}
                  className="text-[11px] text-amber-300/80 hover:text-amber-200 underline cursor-pointer"
                >
                  Clear skipped ({duplicateCount})
                </button>
              )}
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearCompleted}
                  className="text-[11px] text-[#94A3AD] hover:text-white underline cursor-pointer"
                >
                  Clear completed ({completedCount})
                </button>
              )}
            </div>
          </div>

          {/* Queue Items */}
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {queue.map((item) => {
              const isActive =
                item.status === 'requesting_url' ||
                item.status === 'uploading' ||
                item.status === 'saving';
              return (
              <div
                key={item.id}
                className={`p-2.5 border rounded-xs space-y-1.5 text-xs font-sans transition-colors ${
                  item.status === 'duplicate'
                    ? 'bg-amber-500/5 border-amber-500/30'
                    : isActive
                    ? 'bg-[#182024] border-teal/45 shadow-[0_0_12px_rgba(1,168,181,0.12)]'
                    : item.status === 'queued'
                    ? 'bg-[#141B1F] border-white/[0.06] opacity-80'
                    : 'bg-[#182024] border-white/10'
                }`}
              >
                {/* File Info Row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {item.type === 'video' ? (
                      <Film className="w-3.5 h-3.5 text-teal shrink-0" />
                    ) : (
                      <ImageIcon className="w-3.5 h-3.5 text-[#94A3AD] shrink-0" />
                    )}
                    <span className="font-mono text-[11px] text-[#F4F7F8] truncate max-w-[240px] sm:max-w-md" title={item.name}>
                      {item.name}
                    </span>
                    <span className="text-[10px] text-[#94A3AD]/70 font-mono shrink-0">
                      ({formatBytes(item.size)})
                    </span>
                    <span className="px-1.5 py-0.2 rounded-2xs bg-teal/15 text-teal text-[9px] font-mono uppercase tracking-wider border border-teal/20 shrink-0">
                      {item.category || targetCategory}
                    </span>
                  </div>

                  {/* Status & Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {item.status === 'queued' && (
                      <span className="text-[10px] text-[#94A3AD] font-mono inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#94A3AD]/70" />
                        <span>Waiting</span>
                      </span>
                    )}

                    {item.status === 'uploading' && (() => {
                      const etaText = formatDuration(item.etaSeconds);
                      const speedText = formatSpeed(item.speedBps);
                      return (
                        <span className="text-[11px] font-mono text-teal flex items-center gap-1.5">
                          {item.statusDetail && (
                            <span className="text-[10px] text-[#94A3AD] hidden md:inline">
                              {item.statusDetail} ·
                            </span>
                          )}
                          {speedText && (
                            <span className="text-[10px] text-[#94A3AD] hidden sm:inline">
                              {speedText} ·
                            </span>
                          )}
                          {etaText && (
                            <span className="text-[10px] text-white/85 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-teal shrink-0" />
                              <span>{etaText}</span>
                              <span className="text-[#94A3AD]">·</span>
                            </span>
                          )}
                          <span>{item.progress}%</span>
                        </span>
                      );
                    })()}

                    {item.status === 'requesting_url' && (
                      <span className="text-[10px] text-[#94A3AD] font-mono">
                        {item.statusDetail || 'Authorizing...'}
                      </span>
                    )}

                    {item.status === 'saving' && (
                      <span className="text-[10px] text-teal font-mono">
                        {item.statusDetail || 'Registering...'}
                      </span>
                    )}

                    {item.status === 'completed' && (
                      <span className="text-[11px] text-teal flex items-center gap-1 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal" />
                        <span>Ready</span>
                      </span>
                    )}

                    {item.status === 'duplicate' && (
                      <span className="text-[10px] text-amber-300 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-300" />
                        <span>Already Uploaded</span>
                      </span>
                    )}

                    {item.status === 'error' && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-red-400 flex items-center gap-1" title={item.errorMessage}>
                          <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                          <span className="hidden sm:inline">Failed</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRetry(item.id)}
                          className="px-1.5 py-0.5 border border-white/10 bg-[#0C1013] text-[10px] rounded-xs hover:border-white/20 flex items-center gap-1 text-[#F4F7F8] cursor-pointer"
                          title="Retry this file"
                        >
                          <RotateCcw className="w-2.5 h-2.5 text-teal" />
                          <span>Retry</span>
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="text-white/40 hover:text-white p-0.5 rounded-xs cursor-pointer"
                      title="Remove from queue"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                {item.status !== 'completed' && item.status !== 'duplicate' && item.status !== 'queued' && (
                  <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                    <div
                      className={`h-1 transition-all duration-150 rounded-full ${
                        item.status === 'error' ? 'bg-red-500' : 'bg-teal'
                      }`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                )}

                {/* Duplicate or Error message detail */}
                {item.status === 'duplicate' && item.errorMessage && (
                  <p className="text-[10px] text-amber-300/90 font-sans leading-tight">
                    {item.errorMessage}
                  </p>
                )}
                {item.status === 'error' && item.errorMessage && (
                  <p className="text-[10px] text-red-400 font-sans leading-tight">
                    {item.errorMessage}
                  </p>
                )}
              </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkUploader;
