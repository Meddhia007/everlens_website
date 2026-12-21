import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import path from 'path';
import mongoose from 'mongoose';
import { getPresignedUploadUrl, isMockR2 } from '@/lib/r2';
import { verifyAdminToken, ADMIN_COOKIE_NAME } from '@/lib/auth';
import { validateContractMetadata } from '@/lib/upload-validator';

export const dynamic = 'force-dynamic';

async function authenticateAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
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

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid gallery ID' }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const { filename, contentType, fileSize } = body;

    if (!filename || typeof filename !== 'string') {
      return NextResponse.json({ error: 'Filename is required' }, { status: 400 });
    }

    const validation = validateContractMetadata(
      filename,
      typeof fileSize === 'number' ? fileSize : undefined
    );

    if (!validation.valid || !validation.fileType) {
      return NextResponse.json(
        { error: validation.error || 'Unsupported contract file format.' },
        { status: 400 }
      );
    }

    const ext = path.extname(filename).toLowerCase() || (validation.fileType === 'pdf' ? '.pdf' : '.jpg');
    const uniqueId = crypto.randomUUID();
    const timestamp = Date.now();
    const r2Key = `galleries/${id}/contracts/${timestamp}-${uniqueId}${ext}`;
    const resolvedContentType = contentType || validation.contentType || 'application/octet-stream';

    let uploadUrl: string;
    if (isMockR2) {
      uploadUrl = `/api/admin/galleries/${id}/contract/upload?key=${encodeURIComponent(r2Key)}`;
    } else {
      const presigned = await getPresignedUploadUrl(r2Key, resolvedContentType, 3600);
      uploadUrl = presigned.uploadUrl;
    }

    return NextResponse.json({
      uploadUrl,
      r2Key,
      fileType: validation.fileType,
      contentType: resolvedContentType,
      originalFilename: filename,
    });
  } catch (error: any) {
    console.error('Failed to generate contract presigned URL:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to prepare contract upload' },
      { status: 500 }
    );
  }
}
