import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { Gallery } from '@/models/Gallery';
import { verifyAdminToken, ADMIN_COOKIE_NAME } from '@/lib/auth';
import { sanitizeObjectId, sanitizeString } from '@/lib/security-sanitize';
import { deleteObjectFromR2 } from '@/lib/r2';

export const dynamic = 'force-dynamic';

async function authenticateAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

function serializeContractFile(galleryId: string, f: any) {
  const fileId = f._id ? f._id.toString() : '';
  return {
    _id: fileId,
    r2Key: f.r2Key,
    filename: f.filename,
    contentType: f.contentType,
    fileType: f.fileType,
    size: f.size,
    uploadedAt: f.uploadedAt ? new Date(f.uploadedAt).toISOString() : new Date().toISOString(),
    viewUrl: `/api/admin/galleries/${galleryId}/contract/${fileId}`,
    downloadUrl: `/api/admin/galleries/${galleryId}/contract/${fileId}?download=1`,
  };
}

// POST: Register an uploaded contract document on the gallery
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

    const cleanId = sanitizeObjectId(id);
    if (!cleanId) {
      return NextResponse.json({ error: 'Invalid gallery ID' }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const r2Key = sanitizeString(body.r2Key, 500);
    const filename = sanitizeString(body.filename, 260);
    const contentType = sanitizeString(body.contentType, 120) || 'application/octet-stream';
    const fileType = body.fileType === 'pdf' ? 'pdf' : 'image';
    const size = typeof body.size === 'number' && body.size >= 0 ? body.size : undefined;

    if (!r2Key || !filename) {
      return NextResponse.json({ error: 'Missing contract file metadata.' }, { status: 400 });
    }

    if (!r2Key.startsWith(`galleries/${cleanId}/contracts/`)) {
      return NextResponse.json({ error: 'Invalid contract storage path.' }, { status: 400 });
    }

    await connectToDatabase();

    const gallery = await Gallery.findById(cleanId);
    if (!gallery) {
      return NextResponse.json({ error: 'Gallery not found' }, { status: 404 });
    }

    if (!Array.isArray(gallery.contractFiles)) {
      gallery.contractFiles = [];
    }

    const newFile = {
      _id: new mongoose.Types.ObjectId(),
      r2Key,
      filename,
      contentType,
      fileType: fileType as 'pdf' | 'image',
      size,
      uploadedAt: new Date(),
    };

    gallery.contractFiles.push(newFile);
    await gallery.save();

    return NextResponse.json(
      {
        success: true,
        contractFile: serializeContractFile(cleanId, newFile),
        contractFiles: gallery.contractFiles.map((f) => serializeContractFile(cleanId, f)),
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Failed to attach contract file:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to save contract file' },
      { status: 500 }
    );
  }
}

// DELETE: Remove a contract file from the gallery and R2
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const admin = await authenticateAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized studio access' }, { status: 401 });
    }

    const cleanId = sanitizeObjectId(id);
    if (!cleanId) {
      return NextResponse.json({ error: 'Invalid gallery ID' }, { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const body = await request.json().catch(() => ({}));
    const fileId = sanitizeString(searchParams.get('fileId') || body.fileId, 64);

    if (!fileId) {
      return NextResponse.json({ error: 'Contract file ID is required' }, { status: 400 });
    }

    await connectToDatabase();

    const gallery = await Gallery.findById(cleanId);
    if (!gallery) {
      return NextResponse.json({ error: 'Gallery not found' }, { status: 404 });
    }

    const existingFiles = gallery.contractFiles || [];
    const target = existingFiles.find((f: any) => f._id?.toString() === fileId);

    if (!target) {
      return NextResponse.json({ error: 'Contract file not found' }, { status: 404 });
    }

    gallery.contractFiles = existingFiles.filter((f: any) => f._id?.toString() !== fileId);
    await gallery.save();

    // Best-effort remove from R2
    if (target.r2Key) {
      deleteObjectFromR2(target.r2Key).catch((err) => {
        console.warn('Failed to delete contract file from R2:', err);
      });
    }

    return NextResponse.json({
      success: true,
      contractFiles: (gallery.contractFiles || []).map((f) => serializeContractFile(cleanId, f)),
    });
  } catch (error: any) {
    console.error('Failed to delete contract file:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to delete contract file' },
      { status: 500 }
    );
  }
}
