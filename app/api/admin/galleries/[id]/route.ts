import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Gallery } from '@/models/Gallery';
import { MediaItem } from '@/models/MediaItem';
import { PrintSelection } from '@/models/PrintSelection';
import { verifyAdminToken, hashPassword, ADMIN_COOKIE_NAME } from '@/lib/auth';
import { encryptClientPassword, decryptClientPassword } from '@/lib/password-vault';
import { sanitizeEmail, sanitizeString, sanitizeObjectId } from '@/lib/security-sanitize';
import mongoose from 'mongoose';

import { deleteObjectFromR2 } from '@/lib/r2';

async function authenticateAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

function sanitizeClientPack(raw: any) {
  if (!raw || typeof raw !== 'object') return undefined;
  const title = sanitizeString(raw.title, 160);
  if (!title) return undefined;
  const type: 'standard' | 'custom' = raw.type === 'custom' ? 'custom' : 'standard';
  const packId = sanitizeString(raw.packId, 64) || undefined;
  const eventLabel = sanitizeString(raw.eventLabel, 100);
  const subtitle = sanitizeString(raw.subtitle, 160);
  const price = sanitizeString(raw.price, 80);
  const notes = sanitizeString(raw.notes, 1000);
  const features: string[] = Array.isArray(raw.features)
    ? raw.features
        .map((f: any) => sanitizeString(f, 200))
        .filter(Boolean)
        .slice(0, 40)
    : [];

  return {
    type,
    packId,
    eventLabel,
    title,
    subtitle,
    price,
    features,
    notes,
  };
}

function sanitizeClientPacks(rawList: any) {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .map((item) => sanitizeClientPack(item))
    .filter((p): p is NonNullable<ReturnType<typeof sanitizeClientPack>> => Boolean(p))
    .slice(0, 20);
}

function sanitizeClientPayment(raw: any) {
  if (!raw || typeof raw !== 'object') return undefined;
  const parsedFinal =
    raw.finalPrice === '' || raw.finalPrice === null || raw.finalPrice === undefined
      ? undefined
      : Number(raw.finalPrice);
  const parsedAdvance =
    raw.advancePaid === '' || raw.advancePaid === null || raw.advancePaid === undefined
      ? undefined
      : Number(raw.advancePaid);

  const finalPrice =
    typeof parsedFinal === 'number' && !isNaN(parsedFinal) && parsedFinal >= 0
      ? Math.round(parsedFinal * 100) / 100
      : undefined;
  const advancePaid =
    typeof parsedAdvance === 'number' && !isNaN(parsedAdvance) && parsedAdvance >= 0
      ? Math.round(parsedAdvance * 100) / 100
      : undefined;

  if (finalPrice === undefined && advancePaid === undefined) {
    return undefined;
  }

  const currency = sanitizeString(raw.currency, 12) || 'DT';
  return {
    finalPrice,
    advancePaid,
    currency,
  };
}

function serializeContractFiles(galleryId: string, files: any[] = []) {
  return (files || []).map((f: any) => {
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
  });
}

// GET: Fetch single gallery details
export async function GET(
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

    await connectToDatabase();

    const gallery = await Gallery.findById(cleanId).select('-passwordHash').lean();
    if (!gallery) {
      return NextResponse.json({ error: 'Gallery not found' }, { status: 404 });
    }

    // Fetch associated counts
    const [mediaCount, printSelection] = await Promise.all([
      MediaItem.countDocuments({ galleryId: cleanId }),
      PrintSelection.findOne({ galleryId: cleanId }).lean(),
    ]);

    const normalizedPacks =
      Array.isArray(gallery.selectedPacks) && gallery.selectedPacks.length > 0
        ? gallery.selectedPacks
        : gallery.selectedPack
        ? [gallery.selectedPack]
        : [];

    const { clientPasswordEncrypted, ...safeGallery } = gallery as any;
    const decryptedPassword = decryptClientPassword(clientPasswordEncrypted);

    return NextResponse.json({
      gallery: {
        ...safeGallery,
        _id: gallery._id.toString(),
        clientPassword: decryptedPassword,
        passwordUpdatedAt: gallery.passwordUpdatedAt || null,
        photoLimit: gallery.photoLimit ?? 50,
        productionStage: gallery.productionStage || 'files_uploaded',
        stageHistory: gallery.stageHistory || [],
        selectedPack: normalizedPacks[0] || null,
        selectedPacks: normalizedPacks,
        payment: gallery.payment || null,
        contractFiles: serializeContractFiles(gallery._id.toString(), gallery.contractFiles || []),
        mediaCount,
        printCount: printSelection?.mediaItemIds?.length || 0,
        printLocked: printSelection?.locked || false,
      },
    });
  } catch (error: any) {
    console.error('Failed to get gallery:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to get gallery' },
      { status: 500 }
    );
  }
}

// PATCH: Update gallery details
export async function PATCH(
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
    const {
      coupleNames,
      weddingDate,
      clientEmail,
      status,
      photoLimit,
      productionStage,
      selectedPack,
      selectedPacks,
      payment,
      expirationDate,
      guestPin,
      guestLinkToken,
      newPassword,
    } = body;

    await connectToDatabase();

    const gallery = await Gallery.findById(cleanId);
    if (!gallery) {
      return NextResponse.json({ error: 'Gallery not found' }, { status: 404 });
    }

    // Check if clientEmail is changing and already taken
    if (clientEmail !== undefined) {
      const cleanEmail = sanitizeEmail(clientEmail);
      if (!cleanEmail) {
        return NextResponse.json({ error: 'Invalid client email address.' }, { status: 400 });
      }
      if (cleanEmail !== gallery.clientEmail) {
        const existing = await Gallery.findOne({
          clientEmail: cleanEmail,
          _id: { $ne: gallery._id },
        });
        if (existing) {
          return NextResponse.json(
            { error: 'Another gallery with this client email already exists.' },
            { status: 409 }
          );
        }
        gallery.clientEmail = cleanEmail;
      }
    }

    if (coupleNames !== undefined) {
      const cleanNames = sanitizeString(coupleNames, 150);
      if (cleanNames) gallery.coupleNames = cleanNames;
    }
    if (weddingDate) gallery.weddingDate = new Date(weddingDate);
    if (status && ['draft', 'active', 'archived'].includes(status)) gallery.status = status;
    if (expirationDate !== undefined) {
      gallery.expirationDate = expirationDate ? new Date(expirationDate) : undefined;
    }
    if (guestPin !== undefined) gallery.guestPin = sanitizeString(guestPin, 10) || undefined;
    if (guestLinkToken !== undefined) gallery.guestLinkToken = sanitizeString(guestLinkToken, 100) || undefined;

    if (selectedPacks !== undefined) {
      const cleanedList = sanitizeClientPacks(selectedPacks);
      gallery.selectedPacks = cleanedList;
      gallery.selectedPack = cleanedList[0] || undefined;
    } else if (selectedPack !== undefined) {
      if (selectedPack === null) {
        gallery.selectedPack = undefined;
        gallery.selectedPacks = [];
      } else {
        const cleaned = sanitizeClientPack(selectedPack);
        gallery.selectedPack = cleaned;
        gallery.selectedPacks = cleaned ? [cleaned] : [];
      }
    }

    if (payment !== undefined) {
      gallery.payment = payment === null ? undefined : sanitizeClientPayment(payment);
    }

    if (photoLimit !== undefined) {
      const parsedLimit = parseInt(photoLimit, 10);
      if (!isNaN(parsedLimit) && parsedLimit > 0) {
        gallery.photoLimit = parsedLimit;
      }
    }

    const validStages = [
      'files_uploaded',
      'editing_photos',
      'photos_ready',
      'editing_film',
      'film_ready',
      'album_production',
      'delivered',
    ];

    if (productionStage && validStages.includes(productionStage)) {
      if (gallery.productionStage !== productionStage) {
        gallery.productionStage = productionStage;

        if (!Array.isArray(gallery.stageHistory)) {
          gallery.stageHistory = [];
        }
        gallery.stageHistory.push({
          stage: productionStage,
          reachedAt: new Date(),
        } as any);

        // Check for email notification milestones (photos_ready, film_ready, delivered)
        const emailMilestones = ['photos_ready', 'film_ready', 'delivered'];
        if (emailMilestones.includes(productionStage) && gallery.clientEmail) {
          const origin = request.nextUrl.origin || 'https://everlensweddings.com';
          const portalUrl = `${origin}/portal`;
          // Import email sender dynamically or use from lib/email
          import('@/lib/email').then(({ sendProductionStageEmail }) => {
            sendProductionStageEmail({
              to: gallery.clientEmail,
              coupleNames: gallery.coupleNames,
              stage: productionStage as any,
              portalUrl,
            }).catch((err) => {
              console.error('Failed to send milestone email:', err);
            });
          });
        }
      }
    }

    // If new password is provided, re-hash it and update admin password vault
    if (newPassword && typeof newPassword === 'string' && newPassword.trim()) {
      const trimmedPassword = newPassword.trim();
      gallery.passwordHash = await hashPassword(trimmedPassword);
      gallery.clientPasswordEncrypted = encryptClientPassword(trimmedPassword);
      gallery.passwordUpdatedAt = new Date();
    }

    await gallery.save();

    const savedPacks =
      Array.isArray(gallery.selectedPacks) && gallery.selectedPacks.length > 0
        ? gallery.selectedPacks
        : gallery.selectedPack
        ? [gallery.selectedPack]
        : [];

    return NextResponse.json({
      success: true,
      gallery: {
        _id: gallery._id.toString(),
        coupleNames: gallery.coupleNames,
        weddingDate: gallery.weddingDate,
        clientEmail: gallery.clientEmail,
        clientPassword: decryptClientPassword(gallery.clientPasswordEncrypted),
        passwordUpdatedAt: gallery.passwordUpdatedAt || null,
        status: gallery.status,
        photoLimit: gallery.photoLimit || 50,
        productionStage: gallery.productionStage || 'files_uploaded',
        stageHistory: gallery.stageHistory || [],
        selectedPack: savedPacks[0] || null,
        selectedPacks: savedPacks,
        payment: gallery.payment || null,
        contractFiles: serializeContractFiles(gallery._id.toString(), gallery.contractFiles || []),
        expirationDate: gallery.expirationDate,
        guestPin: gallery.guestPin,
        guestLinkToken: gallery.guestLinkToken,
        updatedAt: gallery.updatedAt,
      },
    });
  } catch (error: any) {
    console.error('Failed to update gallery:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to update gallery' },
      { status: 500 }
    );
  }
}

// DELETE: Remove gallery and associated media & print records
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

    await connectToDatabase();

    const deleted = await Gallery.findByIdAndDelete(cleanId);
    if (!deleted) {
      return NextResponse.json({ error: 'Gallery not found' }, { status: 404 });
    }

    // Best-effort cleanup of contract files stored in R2
    if (Array.isArray(deleted.contractFiles) && deleted.contractFiles.length > 0) {
      await Promise.allSettled(
        deleted.contractFiles.map((f) => deleteObjectFromR2(f.r2Key))
      );
    }

    // Cascade delete associated items
    await Promise.all([
      MediaItem.deleteMany({ galleryId: cleanId }),
      PrintSelection.deleteMany({ galleryId: cleanId }),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Gallery and associated records deleted successfully.',
    });
  } catch (error: any) {
    console.error('Failed to delete gallery:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to delete gallery' },
      { status: 500 }
    );
  }
}
