import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Gallery } from '@/models/Gallery';
import {
  verifyAdminToken,
  signClientToken,
  ADMIN_COOKIE_NAME,
  CLIENT_COOKIE_NAME,
} from '@/lib/auth';
import { sanitizeObjectId } from '@/lib/security-sanitize';
import { logAuditEvent } from '@/lib/audit';

// GET: Authenticated studio admin opens any client's portal directly without needing their password
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const adminToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const admin = adminToken ? await verifyAdminToken(adminToken) : null;

    if (!admin) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    const cleanId = sanitizeObjectId(id);
    if (!cleanId) {
      return NextResponse.json({ error: 'Invalid client ID' }, { status: 400 });
    }

    await connectToDatabase();
    const gallery = await Gallery.findById(cleanId)
      .select('coupleNames clientEmail')
      .lean();

    if (!gallery) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    const clientToken = await signClientToken({
      sub: gallery._id.toString(),
      galleryId: gallery._id.toString(),
      clientEmail: gallery.clientEmail,
      coupleNames: gallery.coupleNames,
      role: 'client',
    });

    await logAuditEvent({
      who: admin.email,
      role: 'admin',
      action: 'admin_direct_portal_access',
      status: 'success',
      galleryId: gallery._id,
      request,
    });

    const redirectUrl = new URL('/portal?admin_access=1', request.url);
    const response = NextResponse.redirect(redirectUrl);

    response.cookies.set({
      name: CLIENT_COOKIE_NAME,
      value: clientToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return response;
  } catch (error: any) {
    console.error('Admin direct portal access error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to open client portal' },
      { status: 500 }
    );
  }
}
