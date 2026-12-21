import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Gallery } from '@/models/Gallery';
import { verifyClientToken, CLIENT_COOKIE_NAME } from '@/lib/auth';
import { getObjectStreamFromR2, getPrivateSignedUrl, isMockR2 } from '@/lib/r2';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  try {
    const { fileId } = await params;
    const token = request.cookies.get(CLIENT_COOKIE_NAME)?.value;
    const session = token ? await verifyClientToken(token) : null;

    if (!session || !session.galleryId) {
      return NextResponse.json({ error: 'Unauthorized client session' }, { status: 401 });
    }

    await connectToDatabase();

    const gallery = await Gallery.findById(session.galleryId)
      .select('status expirationDate contractFiles')
      .lean();

    if (!gallery) {
      return NextResponse.json({ error: 'Gallery not found' }, { status: 404 });
    }

    const isExpired =
      gallery.status === 'archived' ||
      Boolean(gallery.expirationDate && new Date(gallery.expirationDate) < new Date());
    if (isExpired) {
      return NextResponse.json({ error: 'Gallery access has expired' }, { status: 403 });
    }

    const file = (gallery.contractFiles || []).find((f: any) => f._id?.toString() === fileId);
    if (!file) {
      return NextResponse.json({ error: 'Contract file not found' }, { status: 404 });
    }

    const isDownload = request.nextUrl.searchParams.get('download') === '1';
    const contentType =
      file.contentType || (file.fileType === 'pdf' ? 'application/pdf' : 'image/jpeg');
    const safeFilename = (file.filename || 'contract').replace(/["\r\n]/g, '');

    if (isDownload && !isMockR2) {
      const signedUrl = await getPrivateSignedUrl(file.r2Key, 900, {
        downloadFilename: safeFilename,
        contentType,
        inline: false,
      });
      return NextResponse.redirect(signedUrl, 302);
    }

    const r2Object = await getObjectStreamFromR2(file.r2Key);
    if (!r2Object) {
      return NextResponse.json({ error: 'Contract document not found in storage' }, { status: 404 });
    }

    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Content-Disposition': `${isDownload ? 'attachment' : 'inline'}; filename="${encodeURIComponent(safeFilename)}"`,
      'Cache-Control': 'private, max-age=300',
    };
    if (r2Object.contentLength) {
      headers['Content-Length'] = r2Object.contentLength.toString();
    }

    return new Response(r2Object.stream, {
      status: 200,
      headers,
    });
  } catch (error: any) {
    console.error('Failed to stream client contract file:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to load contract document' },
      { status: 500 }
    );
  }
}
