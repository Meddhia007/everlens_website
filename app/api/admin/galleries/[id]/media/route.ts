import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { MediaItem } from '@/models/MediaItem';
import { PrintSelection } from '@/models/PrintSelection';
import { PhotoComment } from '@/models/PhotoComment';
import { getPresignedDownloadUrl, deleteObjectFromR2 } from '@/lib/r2';
import { verifyAdminToken, ADMIN_COOKIE_NAME } from '@/lib/auth';
import { validateUploadMetadata } from '@/lib/upload-validator';
import mongoose from 'mongoose';

async function authenticateAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET: List all media items for this gallery with presigned preview URLs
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

    const galleryId = id;
    if (!mongoose.Types.ObjectId.isValid(galleryId)) {
      return NextResponse.json({ error: 'Invalid gallery ID' }, { status: 400 });
    }

    await connectToDatabase();

    const items = await MediaItem.find({ galleryId })
      .sort({ createdAt: -1 })
      .lean();

    // Attach preview URLs for grid preview
    const enrichedItems = await Promise.all(
      items.map(async (item) => {
        let viewUrl: string | null = null;
        let thumbnailUrl: string | null = null;

        if (item.type === 'photo') {
          viewUrl = `/api/media/preview?id=${item._id}&w=1600`;
          thumbnailUrl = `/api/media/preview?id=${item._id}&w=800`;
        } else {
          try {
            viewUrl = await getPresignedDownloadUrl(item.r2Key, 3600);
          } catch {
            viewUrl = null;
          }
          if (item.thumbnailR2Key) {
            thumbnailUrl = `/api/media/preview?id=${item._id}&w=800`;
          }
        }

        return {
          ...item,
          _id: item._id.toString(),
          galleryId: item.galleryId.toString(),
          url: viewUrl,
          thumbnailUrl,
          downloadUrl: `/api/portal/media/${item._id}/download`,
        };
      })
    );

    return NextResponse.json({ media: enrichedItems });
  } catch (error: any) {
    console.error('Failed to fetch gallery media:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch media' },
      { status: 500 }
    );
  }
}

// POST: Create a new MediaItem after successful direct R2 upload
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

    const body = await request.json();
    const {
      originalFilename,
      r2Key,
      thumbnailR2Key,
      previewR2Key,
      type = 'photo',
      category = type === 'video' ? 'films' : 'photography',
      isPublicPortfolio = false,
      printNote,
    } = body;

    if (!originalFilename || !r2Key) {
      return NextResponse.json(
        { error: 'Original filename and R2 key are required.' },
        { status: 400 }
      );
    }

    const cleanFilename = String(originalFilename).trim();

    const metadataValidation = validateUploadMetadata(cleanFilename);
    if (!metadataValidation.valid) {
      return NextResponse.json(
        { error: metadataValidation.error || 'Invalid file format.' },
        { status: 400 }
      );
    }

    if (typeof r2Key !== 'string' || !r2Key.startsWith(`galleries/${galleryId}/`)) {
      return NextResponse.json(
        { error: 'Invalid storage key for this gallery.' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Prevent duplicate filenames within this exact client gallery
    const duplicateExists = await MediaItem.exists({
      galleryId,
      originalFilename: { $regex: new RegExp(`^${escapeRegex(cleanFilename)}$`, 'i') },
    });

    if (duplicateExists) {
      // Best-effort cleanup of newly uploaded duplicate object from R2
      deleteObjectFromR2(r2Key.trim()).catch(() => {});
      if (thumbnailR2Key) {
        deleteObjectFromR2(String(thumbnailR2Key).trim()).catch(() => {});
      }
      return NextResponse.json(
        {
          error: `"${cleanFilename}" is already uploaded in this client gallery.`,
          duplicate: true,
        },
        { status: 409 }
      );
    }

    const mediaItem = await MediaItem.create({
      galleryId,
      originalFilename: cleanFilename,
      r2Key: r2Key.trim(),
      thumbnailR2Key: thumbnailR2Key ? thumbnailR2Key.trim() : undefined,
      previewR2Key: previewR2Key ? previewR2Key.trim() : undefined,
      type,
      category,
      isPublicPortfolio: Boolean(isPublicPortfolio),
      isPrintSelected: false,
      printNote,
    });

    // Generate view URL (optimized preview for photos, stream URL for videos)
    let viewUrl: string | null = null;
    let thumbnailUrl: string | null = null;

    if (type === 'photo') {
      viewUrl = `/api/media/preview?id=${mediaItem._id}&w=1600`;
      thumbnailUrl = `/api/media/preview?id=${mediaItem._id}&w=800`;
    } else {
      try {
        viewUrl = await getPresignedDownloadUrl(mediaItem.r2Key, 3600);
      } catch {
        viewUrl = null;
      }
      if (mediaItem.thumbnailR2Key) {
        thumbnailUrl = `/api/media/preview?id=${mediaItem._id}&w=800`;
      }
    }

    return NextResponse.json(
      {
        success: true,
        mediaItem: {
          ...mediaItem.toObject(),
          _id: mediaItem._id.toString(),
          galleryId: mediaItem.galleryId.toString(),
          url: viewUrl,
          thumbnailUrl,
          downloadUrl: `/api/portal/media/${mediaItem._id}/download`,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Failed to create media item:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to record media item' },
      { status: 500 }
    );
  }
}

// PATCH: Bulk update celebration category for selected media items in this gallery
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

    const galleryId = id;
    if (!mongoose.Types.ObjectId.isValid(galleryId)) {
      return NextResponse.json({ error: 'Invalid gallery ID' }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const rawIds: unknown[] = Array.isArray(body.mediaIds) ? body.mediaIds : [];
    const validIds = rawIds.filter(
      (mid): mid is string => typeof mid === 'string' && mongoose.Types.ObjectId.isValid(mid)
    );
    const category =
      typeof body.category === 'string' ? body.category.trim().toLowerCase() : '';

    if (validIds.length === 0) {
      return NextResponse.json(
        { error: 'Please select at least one media item to update.' },
        { status: 400 }
      );
    }

    if (!category || category.length > 80) {
      return NextResponse.json(
        { error: 'A valid target celebration category is required.' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Update only items belonging strictly to this gallery
    const matchingItems = await MediaItem.find({
      _id: { $in: validIds },
      galleryId,
    })
      .select('_id')
      .lean();

    if (matchingItems.length === 0) {
      return NextResponse.json({ error: 'No matching media items found.' }, { status: 404 });
    }

    const confirmedIds = matchingItems.map((item) => item._id.toString());

    await MediaItem.updateMany(
      { _id: { $in: confirmedIds }, galleryId },
      { $set: { category } }
    );

    return NextResponse.json({
      success: true,
      updatedCount: confirmedIds.length,
      updatedIds: confirmedIds,
      category,
    });
  } catch (error: any) {
    console.error('Failed to bulk update media category:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to update selected items' },
      { status: 500 }
    );
  }
}

// DELETE: Bulk delete multiple media items belonging to this gallery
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

    const galleryId = id;
    if (!mongoose.Types.ObjectId.isValid(galleryId)) {
      return NextResponse.json({ error: 'Invalid gallery ID' }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const rawIds: unknown[] = Array.isArray(body.mediaIds) ? body.mediaIds : [];
    const validIds = rawIds
      .filter((mid): mid is string => typeof mid === 'string' && mongoose.Types.ObjectId.isValid(mid));

    if (validIds.length === 0) {
      return NextResponse.json(
        { error: 'Please select at least one media item to delete.' },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Fetch only items that belong strictly to this gallery
    const itemsToDelete = await MediaItem.find({
      _id: { $in: validIds },
      galleryId,
    })
      .select('_id r2Key thumbnailR2Key previewR2Key')
      .lean();

    if (itemsToDelete.length === 0) {
      return NextResponse.json({ error: 'No matching media items found.' }, { status: 404 });
    }

    const confirmedIds = itemsToDelete.map((item) => item._id.toString());

    // Collect all R2 keys to delete (best-effort)
    const r2Keys: string[] = [];
    itemsToDelete.forEach((item) => {
      if (item.r2Key) r2Keys.push(item.r2Key);
      if (item.thumbnailR2Key) r2Keys.push(item.thumbnailR2Key);
      if (item.previewR2Key) r2Keys.push(item.previewR2Key);
    });

    // Delete R2 objects in parallel chunks of 15 to avoid overwhelming sockets
    const chunkSize = 15;
    for (let i = 0; i < r2Keys.length; i += chunkSize) {
      const chunk = r2Keys.slice(i, i + chunkSize);
      await Promise.allSettled(chunk.map((key) => deleteObjectFromR2(key)));
    }

    // Remove records from MongoDB and cascade clean print selections & photo comments
    await Promise.all([
      MediaItem.deleteMany({ _id: { $in: confirmedIds }, galleryId }),
      PrintSelection.updateMany(
        { galleryId },
        { $pull: { mediaItemIds: { $in: confirmedIds } } }
      ),
      PhotoComment.deleteMany({ mediaItemId: { $in: confirmedIds }, galleryId }),
    ]);

    return NextResponse.json({
      success: true,
      deletedIds: confirmedIds,
      deletedCount: confirmedIds.length,
    });
  } catch (error: any) {
    console.error('Failed to bulk delete media items:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to delete selected media items' },
      { status: 500 }
    );
  }
}
