import React from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  verifyClientToken,
  verifyAdminToken,
  CLIENT_COOKIE_NAME,
  ADMIN_COOKIE_NAME,
} from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { Gallery } from '@/models/Gallery';
import { MediaItem } from '@/models/MediaItem';
import { PrintSelection } from '@/models/PrintSelection';
import { DownloadRequest } from '@/models/DownloadRequest';
import { getPresignedDownloadUrl } from '@/lib/r2';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { PortalSanctuaryView } from '@/components/portal/PortalSanctuaryView';
import { PortalMediaItem } from '@/components/portal/PortalLightbox';

export default async function ClientPortalPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CLIENT_COOKIE_NAME)?.value;
  const session = token ? await verifyClientToken(token) : null;
  const adminToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const adminSession = adminToken ? await verifyAdminToken(adminToken) : null;

  if (!session || !session.galleryId) {
    redirect('/portal/login');
  }

  let weddingDate: string | undefined = undefined;
  let mediaList: PortalMediaItem[] = [];
  let isPrintLocked = false;
  let printSubmittedAt: string | null = null;
  let selectedPrintIds: string[] = [];

  try {
    await connectToDatabase();

    // Fetch Gallery metadata
    const gallery = await Gallery.findById(session.galleryId)
      .select(
        'coupleNames weddingDate status expirationDate photoLimit productionStage stageHistory selectedPack selectedPacks payment contractFiles'
      )
      .lean();

    // Restrict client access if gallery is archived or past expirationDate (admins can always access)
    const isExpired =
      !gallery ||
      (!adminSession &&
        (gallery.status === 'archived' ||
          Boolean(gallery.expirationDate && new Date(gallery.expirationDate) < new Date())));

    if (isExpired) {
      return (
        <div className="min-h-screen bg-[#090C0E] text-[#F4F7F8] flex flex-col font-sans relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[480px] h-[480px] rounded-full bg-[#01A8B5]/10 blur-[140px] pointer-events-none"
          />
          <main className="flex-1 flex flex-col items-center justify-center p-6 text-center relative z-10">
            <div className="max-w-md w-full bg-[#111619]/90 border border-white/10 p-8 sm:p-10 rounded-2xl space-y-6 text-left shadow-2xl backdrop-blur-xl">
              <div className="flex flex-col items-center text-center space-y-4">
                <Logo size="md" theme="on-dark" />
                <div className="space-y-2 pt-2">
                  <h1 className="font-serif text-2xl sm:text-3xl text-white font-normal tracking-tight">
                    This gallery has expired — contact us
                  </h1>
                  <p className="text-xs font-sans text-white/65 leading-relaxed max-w-sm mx-auto">
                    The online delivery window for this wedding collection has concluded and the gallery is currently archived. All photographs and films remain safely preserved in our permanent studio vaults.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-[#090C0E] border border-white/10 rounded-xl text-xs font-sans text-white/80 space-y-2">
                <p className="font-medium text-white">Need to access your collection?</p>
                <p className="text-white/60 leading-relaxed">
                  To request gallery reactivation, retrieve full-resolution archives, or order heirloom print editions, please reach out directly:
                </p>
                <div className="pt-1 font-mono text-[11px] text-[#01A8B5] space-y-1">
                  <div>everlensweddings@gmail.com</div>
                  <div>+216 26 555 785</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-sans">
                <Link
                  href="/#contact"
                  className="text-[#01A8B5] hover:underline font-medium cursor-pointer"
                >
                  Contact Studio
                </Link>
                <form action="/api/auth/client/logout" method="POST">
                  <button
                    type="submit"
                    className="text-white/50 hover:text-white transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </form>
              </div>
            </div>
          </main>
        </div>
      );
    }

    if (gallery?.weddingDate) {
      weddingDate = new Date(gallery.weddingDate).toISOString();
    }

    // Fetch PrintSelection status
    const printSelection = await PrintSelection.findOne({ galleryId: session.galleryId }).lean();
    if (printSelection) {
      isPrintLocked = !!printSelection.locked;
      printSubmittedAt = printSelection.submittedAt
        ? new Date(printSelection.submittedAt).toISOString()
        : null;
      selectedPrintIds = (printSelection.mediaItemIds || []).map((id) => id.toString());
    }

    // Fetch this gallery's media items only
    const rawItems = await MediaItem.find({ galleryId: session.galleryId })
      .sort({ createdAt: -1 })
      .lean();

    // Attach web-optimized preview URLs for photos and signed streaming URLs for videos
    mediaList = await Promise.all(
      rawItems.map(async (item) => {
        let viewUrl: string | null = null;
        let thumbnailUrl: string | null = null;

        if (item.type === 'photo') {
          // Optimized WebP preview for display (1600px width, ~180KB instead of 25MB)
          viewUrl = `/api/media/preview?id=${item._id}&w=1600`;
          thumbnailUrl = `/api/media/preview?id=${item._id}&w=800`;
        } else {
          // Video: stream URL for playback in lightbox
          try {
            viewUrl = await getPresignedDownloadUrl(item.r2Key, 3600);
          } catch {
            viewUrl = null;
          }
          if (item.thumbnailR2Key) {
            thumbnailUrl = `/api/media/preview?id=${item._id}&w=800`;
          }
        }

        const isSelected =
          selectedPrintIds.includes(item._id.toString()) || !!item.isPrintSelected;

        return {
          _id: item._id.toString(),
          galleryId: item.galleryId.toString(),
          originalFilename: item.originalFilename,
          r2Key: item.r2Key,
          type: item.type,
          category: item.category,
          url: viewUrl,
          thumbnailUrl,
          downloadUrl: `/api/portal/media/${item._id}/download`,
          isPrintSelected: isSelected,
          printNote: item.printNote || '',
        };
      })
    );

    // Fetch recent download requests
    const rawDownloadRequests = await DownloadRequest.find({ galleryId: session.galleryId })
      .sort({ requestedAt: -1 })
      .limit(5)
      .lean();

    const initialDownloadRequests = rawDownloadRequests.map((req) => ({
      _id: req._id.toString(),
      status: req.status,
      downloadUrl: req.status === 'ready'
        ? (req.downloadUrl?.includes('unsplash.com') ? '/api/portal/downloads/zip?type=everything' : req.downloadUrl)
        : undefined,
      expiresAt: req.expiresAt ? new Date(req.expiresAt).toISOString() : undefined,
      itemCount: req.itemCount,
      requestedAt: req.requestedAt ? new Date(req.requestedAt).toISOString() : undefined,
      completedAt: req.completedAt ? new Date(req.completedAt).toISOString() : undefined,
    }));

    const rawPacks =
      Array.isArray(gallery?.selectedPacks) && gallery.selectedPacks.length > 0
        ? gallery.selectedPacks
        : gallery?.selectedPack
        ? [gallery.selectedPack]
        : [];

    const selectedPacks = rawPacks.map((p: any) => ({
      type: p.type === 'custom' ? ('custom' as const) : ('standard' as const),
      packId: p.packId || undefined,
      eventLabel: p.eventLabel || '',
      title: p.title,
      subtitle: p.subtitle || '',
      features: Array.isArray(p.features) ? p.features : [],
      notes: p.notes || '',
    }));

    const payment = gallery?.payment
      ? {
          finalPrice: gallery.payment.finalPrice,
          advancePaid: gallery.payment.advancePaid,
          currency: gallery.payment.currency || 'DT',
        }
      : null;

    const contractFiles = (gallery?.contractFiles || []).map((f: any) => {
      const fileId = f._id ? f._id.toString() : '';
      return {
        _id: fileId,
        filename: f.filename,
        contentType: f.contentType,
        fileType: f.fileType === 'pdf' ? ('pdf' as const) : ('image' as const),
        size: f.size,
        uploadedAt: f.uploadedAt ? new Date(f.uploadedAt).toISOString() : new Date().toISOString(),
        viewUrl: `/api/portal/contract/${fileId}`,
        downloadUrl: `/api/portal/contract/${fileId}?download=1`,
      };
    });

    return (
      <PortalSanctuaryView
        coupleNames={session.coupleNames}
        weddingDate={weddingDate}
        photoLimit={gallery?.photoLimit || 50}
        productionStage={gallery?.productionStage || 'files_uploaded'}
        stageHistory={(gallery?.stageHistory || []).map((h) => ({
          stage: h.stage,
          reachedAt: h.reachedAt ? new Date(h.reachedAt).toISOString() : new Date().toISOString(),
        }))}
        selectedPacks={selectedPacks}
        payment={payment}
        contractFiles={contractFiles}
        initialMedia={mediaList}
        initialLocked={isPrintLocked}
        initialSubmittedAt={printSubmittedAt}
        initialSelectedIds={selectedPrintIds}
        initialDownloadRequests={initialDownloadRequests}
      />
    );
  } catch (error) {
    console.error('Failed to load client portal media:', error);
  }

  return (
    <PortalSanctuaryView
      coupleNames={session.coupleNames}
      weddingDate={weddingDate}
      photoLimit={50}
      productionStage="files_uploaded"
      stageHistory={[]}
      selectedPacks={[]}
      payment={null}
      contractFiles={[]}
      initialMedia={mediaList}
      initialLocked={isPrintLocked}
      initialSubmittedAt={printSubmittedAt}
      initialSelectedIds={selectedPrintIds}
      initialDownloadRequests={[]}
    />
  );
}
