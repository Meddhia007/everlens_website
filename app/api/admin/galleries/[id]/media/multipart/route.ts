import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import mongoose from 'mongoose';
import {
  createMultipartUpload,
  getMultipartPartUrls,
  completeMultipartUpload,
  abortMultipartUpload,
  isMockR2,
} from '@/lib/r2';
import { verifyAdminToken, ADMIN_COOKIE_NAME } from '@/lib/auth';
import { validateUploadMetadata } from '@/lib/upload-validator';
import { connectToDatabase } from '@/lib/mongodb';
import { MediaItem } from '@/models/MediaItem';

export const dynamic = 'force-dynamic';

async function authenticateAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const admin = await authenticateAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized studio access' }, { status: 401 });
    }

    const galleryId = id;
    if (!mongoose.Types.ObjectId.isValid(galleryId)) {
      return NextResponse.json({ error: 'Invalid gallery ID' }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const action = typeof body.action === 'string' ? body.action : '';

    // 1. CREATE MULTIPART UPLOAD SESSION
    if (action === 'create') {
      const { filename, contentType, fileSize } = body;
      if (!filename || typeof filename !== 'string') {
        return NextResponse.json({ error: 'Filename is required' }, { status: 400 });
      }

      const cleanFilename = filename.trim();
      const resolvedSize = typeof fileSize === 'number' ? fileSize : undefined;

      const metadataValidation = validateUploadMetadata(cleanFilename, resolvedSize);
      if (!metadataValidation.valid) {
        return NextResponse.json(
          { error: metadataValidation.error || 'Invalid file format or size.' },
          { status: 400 }
        );
      }

      // Prevent duplicate filenames within this exact client gallery
      await connectToDatabase();
      const duplicateExists = await MediaItem.exists({
        galleryId,
        originalFilename: { $regex: new RegExp(`^${escapeRegex(cleanFilename)}$`, 'i') },
      });

      if (duplicateExists) {
        return NextResponse.json(
          {
            error: `"${cleanFilename}" is already uploaded in this client gallery.`,
            duplicate: true,
          },
          { status: 409 }
        );
      }

      const mediaType = metadataValidation.type || 'video';
      const isVideo = mediaType === 'video';
      const extMatch = cleanFilename.match(/\.([a-zA-Z0-9]+)$/);
      const ext = extMatch ? `.${extMatch[1].toLowerCase()}` : isVideo ? '.mp4' : '.jpg';
      const uniqueId = crypto.randomUUID();
      const timestamp = Date.now();
      const r2Key = `galleries/${galleryId}/${mediaType}s/${timestamp}-${uniqueId}${ext}`;
      const effectiveContentType = contentType || (isVideo ? 'video/mp4' : 'image/jpeg');

      if (isMockR2) {
        return NextResponse.json({
          isMock: true,
          r2Key,
          type: mediaType,
          originalFilename: cleanFilename,
        });
      }

      const { uploadId } = await createMultipartUpload(r2Key, effectiveContentType);

      return NextResponse.json({
        isMock: false,
        uploadId,
        r2Key,
        type: mediaType,
        originalFilename: cleanFilename,
      });
    }

    // 2. SIGN BATCH OF PART PUT URLS
    if (action === 'sign-parts') {
      const { r2Key, uploadId, partNumbers } = body;
      if (
        typeof r2Key !== 'string' ||
        !r2Key.startsWith(`galleries/${galleryId}/`) ||
        typeof uploadId !== 'string' ||
        !uploadId.trim() ||
        !Array.isArray(partNumbers) ||
        partNumbers.length === 0
      ) {
        return NextResponse.json({ error: 'Invalid multipart sign request' }, { status: 400 });
      }

      const validParts = partNumbers
        .map((n: any) => Math.floor(Number(n)))
        .filter((n: number) => Number.isFinite(n) && n >= 1 && n <= 10000)
        .slice(0, 50);

      if (validParts.length === 0) {
        return NextResponse.json({ error: 'No valid part numbers provided' }, { status: 400 });
      }

      const parts = await getMultipartPartUrls(r2Key, uploadId, validParts, 3600);
      return NextResponse.json({ parts });
    }

    // 3. COMPLETE MULTIPART UPLOAD
    if (action === 'complete') {
      const { r2Key, uploadId, parts } = body;
      if (
        typeof r2Key !== 'string' ||
        !r2Key.startsWith(`galleries/${galleryId}/`) ||
        typeof uploadId !== 'string' ||
        !uploadId.trim() ||
        !Array.isArray(parts) ||
        parts.length === 0
      ) {
        return NextResponse.json({ error: 'Invalid multipart complete request' }, { status: 400 });
      }

      const sanitizedParts = parts
        .map((p: any) => ({
          PartNumber: Math.floor(Number(p.PartNumber)),
          ETag: typeof p.ETag === 'string' ? p.ETag.trim() : '',
        }))
        .filter((p) => Number.isFinite(p.PartNumber) && p.PartNumber >= 1 && p.ETag.length > 0);

      if (sanitizedParts.length !== parts.length) {
        return NextResponse.json(
          {
            error:
              'Missing ETag from Cloudflare R2 response. Ensure your R2 bucket CORS ExposeHeaders includes "ETag".',
          },
          { status: 400 }
        );
      }

      await completeMultipartUpload(r2Key, uploadId, sanitizedParts);
      return NextResponse.json({ success: true, r2Key });
    }

    // 4. ABORT MULTIPART UPLOAD (CLEANUP)
    if (action === 'abort') {
      const { r2Key, uploadId } = body;
      if (
        typeof r2Key === 'string' &&
        r2Key.startsWith(`galleries/${galleryId}/`) &&
        typeof uploadId === 'string' &&
        uploadId.trim()
      ) {
        await abortMultipartUpload(r2Key, uploadId);
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unknown multipart action' }, { status: 400 });
  } catch (error: any) {
    console.error('Multipart upload error:', error);
    return NextResponse.json(
      { error: error?.message || 'Multipart upload request failed' },
      { status: 500 }
    );
  }
}
