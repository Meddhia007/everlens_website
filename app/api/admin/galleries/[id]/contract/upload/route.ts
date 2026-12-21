import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { verifyAdminToken, ADMIN_COOKIE_NAME } from '@/lib/auth';
import { validateContractMagicBytes, MAX_CONTRACT_BYTES } from '@/lib/upload-validator';
import { uploadObjectToR2 } from '@/lib/r2';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function authenticateAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function PUT(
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

    const { searchParams } = new URL(request.url);
    let key = searchParams.get('key') || request.headers.get('x-r2-key') || '';
    key = key.replace(/^\/+/, '').replace(/\.\./g, '');

    if (!key.startsWith(`galleries/${id}/contracts/`)) {
      return NextResponse.json({ error: 'Invalid contract storage key' }, { status: 400 });
    }

    const buffer = Buffer.from(await request.arrayBuffer());
    if (buffer.length > MAX_CONTRACT_BYTES) {
      return NextResponse.json({ error: 'Contract file exceeds the 25MB limit.' }, { status: 400 });
    }

    const validation = validateContractMagicBytes(buffer);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error || 'Invalid contract file signature.' },
        { status: 400 }
      );
    }

    await uploadObjectToR2(
      key,
      buffer,
      validation.mimeType || (validation.fileType === 'pdf' ? 'application/pdf' : 'image/jpeg')
    );

    const etag = `"${crypto.createHash('md5').update(buffer).digest('hex')}"`;
    return new NextResponse(null, {
      status: 200,
      headers: { ETag: etag },
    });
  } catch (error: any) {
    console.error('Failed to upload contract file:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to upload contract file' },
      { status: 500 }
    );
  }
}
