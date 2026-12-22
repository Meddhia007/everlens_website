import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Gallery } from '@/models/Gallery';
import {
  verifyClientToken,
  comparePassword,
  hashPassword,
  CLIENT_COOKIE_NAME,
} from '@/lib/auth';
import { encryptClientPassword } from '@/lib/password-vault';
import { logAuditEvent } from '@/lib/audit';

// POST: Authenticated client changes their own portal password
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get(CLIENT_COOKIE_NAME)?.value;
    const session = token ? await verifyClientToken(token) : null;

    if (!session || !session.galleryId) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in again.' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const currentPassword =
      typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword =
      typeof body.newPassword === 'string' ? body.newPassword.trim() : '';

    if (!currentPassword) {
      return NextResponse.json(
        { error: 'Please enter your current password.' },
        { status: 400 }
      );
    }

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { error: 'New password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    if (newPassword.length > 100) {
      return NextResponse.json(
        { error: 'New password is too long (maximum 100 characters).' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const gallery = await Gallery.findById(session.galleryId);
    if (!gallery) {
      return NextResponse.json({ error: 'Gallery not found.' }, { status: 404 });
    }

    const matchesCurrent = await comparePassword(currentPassword, gallery.passwordHash);
    if (!matchesCurrent) {
      await logAuditEvent({
        who: gallery.clientEmail,
        role: 'client',
        action: 'client_password_change_failed',
        status: 'failure',
        galleryId: gallery._id,
        request,
      });

      return NextResponse.json(
        { error: 'Current password is incorrect.' },
        { status: 400 }
      );
    }

    gallery.passwordHash = await hashPassword(newPassword);
    gallery.clientPasswordEncrypted = encryptClientPassword(newPassword);
    gallery.passwordUpdatedAt = new Date();
    await gallery.save();

    await logAuditEvent({
      who: gallery.clientEmail,
      role: 'client',
      action: 'client_password_changed',
      status: 'success',
      galleryId: gallery._id,
      request,
    });

    return NextResponse.json({
      success: true,
      message: 'Your portal password has been updated successfully.',
    });
  } catch (error: any) {
    console.error('Client password change error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to update password.' },
      { status: 500 }
    );
  }
}
