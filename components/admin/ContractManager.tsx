'use client';

import React, { useState, useRef } from 'react';
import {
  FileText,
  Image as ImageIcon,
  UploadCloud,
  Trash2,
  Eye,
  Download,
  ExternalLink,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export interface ContractFileItem {
  _id: string;
  r2Key: string;
  filename: string;
  contentType: string;
  fileType: 'pdf' | 'image';
  size?: number;
  uploadedAt: string;
  viewUrl: string;
  downloadUrl: string;
}

export async function uploadContractFilesToGallery(
  galleryId: string,
  files: File[]
): Promise<{ uploaded: ContractFileItem[]; errors: string[] }> {
  const uploaded: ContractFileItem[] = [];
  const errors: string[] = [];

  for (const file of files) {
    try {
      // 1. Request presigned upload URL
      const presignRes = await fetch(`/api/admin/galleries/${galleryId}/contract/presigned`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          fileSize: file.size,
        }),
      });
      const presignData = await presignRes.json();
      if (!presignRes.ok) {
        errors.push(`${file.name}: ${presignData.error || 'Invalid file'}`);
        continue;
      }

      // 2. Upload directly via PUT
      const putRes = await fetch(presignData.uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': presignData.contentType || file.type || 'application/octet-stream',
        },
        body: file,
      });
      if (!putRes.ok) {
        errors.push(`${file.name}: Upload to storage failed (${putRes.status})`);
        continue;
      }

      // 3. Register metadata in gallery document
      const saveRes = await fetch(`/api/admin/galleries/${galleryId}/contract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          r2Key: presignData.r2Key,
          filename: file.name,
          contentType: presignData.contentType,
          fileType: presignData.fileType,
          size: file.size,
        }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        errors.push(`${file.name}: ${saveData.error || 'Failed to save contract'}`);
        continue;
      }

      if (saveData.contractFile) {
        uploaded.push(saveData.contractFile);
      }
    } catch (err: any) {
      errors.push(`${file.name}: ${err?.message || 'Upload failed'}`);
    }
  }

  return { uploaded, errors };
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface ContractManagerProps {
  galleryId: string;
  contractFiles: ContractFileItem[];
  onChange: (files: ContractFileItem[]) => void;
  readOnly?: boolean;
}

export const ContractManager: React.FC<ContractManagerProps> = ({
  galleryId,
  contractFiles,
  onChange,
  readOnly = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<ContractFileItem | null>(null);

  const imageFiles = contractFiles.filter((f) => f.fileType === 'image');

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    setIsUploading(true);

    const { uploaded, errors } = await uploadContractFilesToGallery(galleryId, files);

    if (uploaded.length > 0) {
      onChange([...contractFiles, ...uploaded]);
      setSuccessMsg(
        `${uploaded.length} contract ${uploaded.length === 1 ? 'document' : 'documents'} uploaded and now visible in the client portal.`
      );
      setTimeout(() => setSuccessMsg(null), 4000);
    }

    if (errors.length > 0) {
      setErrorMsg(errors.join(' · '));
    }

    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (file: ContractFileItem) => {
    setDeletingId(file._id);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/admin/galleries/${galleryId}/contract?fileId=${encodeURIComponent(file._id)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to delete contract file.');
      } else {
        onChange(data.contractFiles || contractFiles.filter((f) => f._id !== file._id));
        if (previewFile?._id === file._id) {
          setPreviewFile(null);
        }
      }
    } catch {
      setErrorMsg('Network error deleting contract file.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleNavigateImage = (dir: -1 | 1) => {
    if (!previewFile || previewFile.fileType !== 'image' || imageFiles.length < 2) return;
    const currentIdx = imageFiles.findIndex((f) => f._id === previewFile._id);
    if (currentIdx === -1) return;
    const nextIdx = (currentIdx + dir + imageFiles.length) % imageFiles.length;
    setPreviewFile(imageFiles[nextIdx]);
  };

  return (
    <div className="space-y-4">
      {/* Feedback banners */}
      {errorMsg && (
        <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-3 bg-teal/10 border border-teal/30 text-teal text-xs rounded-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Upload Dropzone (Edit mode only) */}
      {!readOnly && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) {
              handleFilesSelected(e.dataTransfer.files);
            }
          }}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`border border-dashed rounded-xs p-5 text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-teal bg-teal/10'
              : 'border-white/15 bg-[#182024]/60 hover:border-teal/50 hover:bg-[#182024]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                handleFilesSelected(e.target.files);
              }
            }}
          />
          <div className="flex flex-col items-center gap-2">
            {isUploading ? (
              <>
                <Loader2 className="w-6 h-6 text-teal animate-spin" />
                <p className="text-xs text-white font-medium">Uploading contract document(s)...</p>
              </>
            ) : (
              <>
                <div className="w-10 h-10 rounded-full bg-teal/10 border border-teal/25 flex items-center justify-center text-teal">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-medium text-white">
                    Click or drag &amp; drop client contract (PDF or Images)
                  </p>
                  <p className="text-[11px] text-[#94A3AD]">
                    Supports PDF documents and scanned/photographed contract pages (JPG, PNG, WebP, HEIC — up to 25MB each)
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Attached Contract Files List */}
      {contractFiles.length === 0 ? (
        <div className="p-4 bg-[#182024]/40 border border-white/[0.06] rounded-xs text-center text-xs text-[#94A3AD]">
          {readOnly
            ? 'No contract uploaded yet for this client. Click Edit to upload a PDF or contract images.'
            : 'No contract uploaded yet for this client. Once uploaded, it will automatically be visible in the client portal.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {contractFiles.map((file, idx) => (
            <div
              key={file._id}
              className="group bg-[#182024] border border-white/10 hover:border-teal/40 rounded-xs overflow-hidden flex flex-col justify-between transition-all"
            >
              {/* Visual Preview Area */}
              <div
                onClick={() => setPreviewFile(file)}
                className="relative h-36 bg-[#0C1013] flex items-center justify-center overflow-hidden cursor-pointer border-b border-white/[0.06]"
              >
                {file.fileType === 'image' ? (
                  <img
                    src={file.viewUrl}
                    alt={file.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-teal">
                    <div className="w-12 h-12 rounded-xs bg-teal/10 border border-teal/30 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-teal" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-teal">
                      PDF Document
                    </span>
                  </div>
                )}

                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-xs bg-[#090C0E]/85 border border-white/10 text-[10px] font-mono uppercase text-[#F4F7F8] flex items-center gap-1">
                  {file.fileType === 'pdf' ? (
                    <FileText className="w-3 h-3 text-teal" />
                  ) : (
                    <ImageIcon className="w-3 h-3 text-teal" />
                  )}
                  <span>{file.fileType === 'pdf' ? 'PDF' : `Page ${idx + 1}`}</span>
                </div>

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#090C0E]/90 border border-teal/50 text-xs text-white font-medium">
                    <Eye className="w-3.5 h-3.5 text-teal" />
                    <span>Preview</span>
                  </span>
                </div>
              </div>

              {/* File Info & Actions */}
              <div className="p-3 space-y-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate" title={file.filename}>
                    {file.filename}
                  </p>
                  <p className="text-[10px] font-mono text-[#94A3AD] mt-0.5">
                    {formatBytes(file.size)}
                    {file.size ? ' · ' : ''}
                    {new Date(file.uploadedAt).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-white/[0.06]">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewFile(file)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs bg-[#0C1013] hover:bg-teal/15 border border-white/10 hover:border-teal/40 text-[11px] text-[#F4F7F8] hover:text-teal transition-colors cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>View</span>
                    </button>
                    <a
                      href={file.downloadUrl}
                      download={file.filename}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs bg-[#0C1013] hover:bg-white/10 border border-white/10 text-[11px] text-[#94A3AD] hover:text-white transition-colors"
                      title="Download contract"
                    >
                      <Download className="w-3 h-3" />
                    </a>
                  </div>

                  {!readOnly && (
                    <button
                      type="button"
                      disabled={deletingId === file._id}
                      onClick={() => handleDelete(file)}
                      className="p-1.5 text-[#94A3AD] hover:text-red-400 hover:bg-red-500/10 rounded-xs transition-colors cursor-pointer disabled:opacity-40"
                      title="Remove contract file"
                    >
                      {deletingId === file._id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Preview Modal (PDF iframe or Image viewer) */}
      {previewFile && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col p-3 sm:p-6"
          onClick={() => setPreviewFile(null)}
        >
          {/* Modal Topbar */}
          <div
            className="flex items-center justify-between gap-4 pb-3 border-b border-white/10 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {previewFile.fileType === 'pdf' ? (
                <FileText className="w-4 h-4 text-teal shrink-0" />
              ) : (
                <ImageIcon className="w-4 h-4 text-teal shrink-0" />
              )}
              <span className="text-sm font-medium text-white truncate">{previewFile.filename}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={previewFile.viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#182024] hover:bg-[#1E2B28] border border-white/10 text-xs text-white transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-teal" />
                <span className="hidden sm:inline">Open in New Tab</span>
              </a>
              <a
                href={previewFile.downloadUrl}
                download={previewFile.filename}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-teal hover:bg-teal/90 text-[#090C0E] font-medium text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="p-1.5 text-[#94A3AD] hover:text-white hover:bg-white/10 rounded-xs transition-colors cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Preview Body */}
          <div
            className="flex-1 min-h-0 flex items-center justify-center pt-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {previewFile.fileType === 'pdf' ? (
              <iframe
                src={previewFile.viewUrl}
                title={previewFile.filename}
                className="w-full h-full max-w-5xl bg-white rounded-xs border border-white/10"
              />
            ) : (
              <div className="relative w-full h-full flex items-center justify-center">
                {imageFiles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleNavigateImage(-1)}
                    className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-[#111619]/90 border border-white/15 text-white hover:border-teal transition-colors cursor-pointer"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}

                <img
                  src={previewFile.viewUrl}
                  alt={previewFile.filename}
                  className="max-w-full max-h-full object-contain rounded-xs shadow-2xl"
                />

                {imageFiles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleNavigateImage(1)}
                    className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-[#111619]/90 border border-white/15 text-white hover:border-teal transition-colors cursor-pointer"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractManager;
