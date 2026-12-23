'use client';

import React, { useState, useMemo } from 'react';
import { CategoryTabs, TabItem } from '../portal/CategoryTabs';
import { EditorialMasonryGrid } from '../portal/EditorialMasonryGrid';
import { PortalLightbox, PortalMediaItem } from '../portal/PortalLightbox';
import { extractClientGalleryCategories, formatCategoryLabel } from '@/lib/categories';
import { formatEditorialDate } from '@/lib/date';
import { Logo } from '@/components/Logo';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/context/LanguageContext';
import { appTranslations } from '@/lib/app-translations';
import { Download, Clock } from 'lucide-react';

interface GuestSanctuaryViewProps {
  coupleNames: string;
  weddingDate?: string;
  initialMedia: PortalMediaItem[];
  token?: string;
}

export const GuestSanctuaryView: React.FC<GuestSanctuaryViewProps> = ({
  coupleNames,
  weddingDate,
  initialMedia,
  token,
}) => {
  const { language } = useLanguage();
  const tg = appTranslations[language].guest;

  // Ensure guest session cookie is verified/stored in background for single-item downloads and streaming
  React.useEffect(() => {
    if (!token) return;
    fetch(`/api/guest/${token}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }).catch(() => {});
  }, [token]);

  // Extract ONLY categories present in this client's gallery
  const clientCategories = useMemo(() => {
    return extractClientGalleryCategories(initialMedia);
  }, [initialMedia]);

  const hasMultipleCelebrations = clientCategories.length > 1;

  // Active Category tab (or active type tab if single celebration)
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('all');
  const [mediaTypeFilter, setMediaTypeFilter] = useState<'all' | 'photo' | 'video'>('all');

  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number>(-1);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Batch download alert state
  const [showBatchAlert, setShowBatchAlert] = useState(false);

  const photoCount = initialMedia.filter((m) => m.type === 'photo').length;
  const filmCount = initialMedia.filter((m) => m.type === 'video').length;

  // Dynamic Tabs definition
  const guestTabs: TabItem[] = useMemo(() => {
    if (hasMultipleCelebrations) {
      return [
        { id: 'all', label: tg.allCelebrations },
        ...clientCategories.map((c) => ({
          id: c.slug,
          label: c.label,
        })),
      ];
    }

    // Single category: tab by format
    const tabs: TabItem[] = [{ id: 'all', label: tg.photosAndVideos }];
    if (photoCount > 0) tabs.push({ id: 'photos', label: tg.photos });
    if (filmCount > 0) tabs.push({ id: 'videos', label: tg.videos });
    return tabs;
  }, [hasMultipleCelebrations, clientCategories, photoCount, filmCount, tg]);

  // Tab counts
  const tabCounts = useMemo(() => {
    if (hasMultipleCelebrations) {
      const counts: Record<string, number> = { all: initialMedia.length };
      clientCategories.forEach((c) => {
        counts[c.slug] = c.totalCount;
      });
      return counts;
    }

    return {
      all: initialMedia.length,
      photos: photoCount,
      videos: filmCount,
    };
  }, [hasMultipleCelebrations, clientCategories, initialMedia.length, photoCount, filmCount]);

  // Counts for the secondary type filter under the active celebration
  const activeCelebrationTypeCounts = useMemo(() => {
    const subset =
      activeCategoryTab === 'all'
        ? initialMedia
        : initialMedia.filter((item) => {
            let cat = (item.category || '').toLowerCase().trim();
            if (!cat || cat === 'photography') cat = 'mariage';
            return cat === activeCategoryTab;
          });

    return {
      all: subset.length,
      photo: subset.filter((m) => m.type === 'photo').length,
      video: subset.filter((m) => m.type === 'video').length,
    };
  }, [initialMedia, activeCategoryTab]);

  // Filter media for current selection
  const currentTabMedia = useMemo(() => {
    if (hasMultipleCelebrations) {
      let filtered = initialMedia;
      if (activeCategoryTab !== 'all') {
        filtered = filtered.filter((item) => {
          let cat = (item.category || '').toLowerCase().trim();
          if (!cat || cat === 'photography') cat = 'mariage';
          return cat === activeCategoryTab;
        });
      }
      if (mediaTypeFilter !== 'all') {
        filtered = filtered.filter((item) => item.type === mediaTypeFilter);
      }
      return filtered;
    }

    // Single celebration mode
    if (activeCategoryTab === 'photos') {
      return initialMedia.filter((item) => item.type === 'photo');
    }
    if (activeCategoryTab === 'videos') {
      return initialMedia.filter((item) => item.type === 'video');
    }
    return initialMedia;
  }, [initialMedia, hasMultipleCelebrations, activeCategoryTab, mediaTypeFilter]);

  const activeTabLabel = useMemo(() => {
    if (hasMultipleCelebrations) {
      if (activeCategoryTab === 'all') return tg.allCelebrations;
      const cat = clientCategories.find((c) => c.slug === activeCategoryTab);
      return cat?.label || formatCategoryLabel(activeCategoryTab);
    }
    return guestTabs.find((t) => t.id === activeCategoryTab)?.label || tg.weddingGallery;
  }, [hasMultipleCelebrations, activeCategoryTab, clientCategories, guestTabs, tg]);

  // Lightbox navigation
  const handleOpenLightbox = (index: number) => {
    setLightboxIndex(index);
    setIsLightboxOpen(true);
  };

  const handleCloseLightbox = () => {
    setIsLightboxOpen(false);
  };

  const handleNavigateLightbox = (newIndex: number) => {
    setLightboxIndex(newIndex);
  };

  return (
    <div className="min-h-screen bg-[#090C0E] text-[#F4F7F8] font-sans pb-24 relative overflow-x-hidden">
      {/* Subtle Ambient Top Glow */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[280px] rounded-full bg-[#01A8B5]/10 blur-[140px] pointer-events-none"
      />

      {/* Top Frosted Glass Guest Navigation */}
      <nav className="sticky top-0 z-30 bg-[#090C0E]/85 backdrop-blur-xl border-b border-white/[0.08] py-3.5 px-4 sm:px-10 flex items-center justify-between gap-3">
        <Logo size="sm" theme="on-dark" />
        <div className="flex items-center gap-2.5 sm:gap-3">
          <LanguageSwitcher size="sm" />
          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/25 text-[10px] font-mono text-[#5FD5DF] uppercase tracking-[0.2em]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#01A8B5]" />
            <span>{tg.guestAccess}</span>
          </div>
        </div>
      </nav>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto p-5 sm:p-10 space-y-10 relative z-10">
        {/* Header Section */}
        <header className="space-y-5 border-b border-white/[0.08] pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#01A8B5] font-mono font-semibold">
                <span className="w-5 h-[1.5px] bg-[#01A8B5]" />
                <span>{tg.weddingGallery}</span>
              </span>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-white tracking-tight">
                {coupleNames}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs font-sans text-white/60 pt-0.5">
                {weddingDate && (
                  <>
                    <span>{formatEditorialDate(weddingDate)}</span>
                    <span className="text-[#01A8B5]">•</span>
                  </>
                )}
                <span>{photoCount} {tg.photographs}</span>
                {filmCount > 0 && (
                  <>
                    <span className="text-[#01A8B5]">•</span>
                    <span>
                      {filmCount} {filmCount === 1 ? tg.cinematicFilm : tg.cinematicFilms}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Quick Notice / Single-Item Download info */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowBatchAlert(true);
                  setTimeout(() => setShowBatchAlert(false), 6000);
                }}
                className="btn-shine flex items-center gap-2 px-5 py-2.5 bg-[#111619] border border-white/15 hover:border-[#01A8B5]/60 hover:bg-[#152024] rounded-full text-xs font-medium text-white transition-all cursor-pointer select-none shadow-sm"
              >
                <Download className="w-3.5 h-3.5 text-[#01A8B5]" />
                <span>{tg.downloadAlbumZip}</span>
              </button>
            </div>
          </div>

          {/* Calm Batch Download Notice */}
          {showBatchAlert && (
            <div className="p-4 bg-[#111619] border border-[#01A8B5]/30 rounded-xl flex items-start gap-3 text-xs font-sans text-white/80 animate-hero-content shadow-lg">
              <Clock className="w-4 h-4 text-[#01A8B5] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-white">{tg.archiveTitle}</p>
                <p className="text-white/60 leading-relaxed">{tg.archiveNotice}</p>
              </div>
            </div>
          )}
        </header>

        {/* Chapter Navigation Tabs */}
        <section className="space-y-6">
          <CategoryTabs
            activeTab={activeCategoryTab}
            onSelectTab={setActiveCategoryTab}
            counts={tabCounts}
            tabs={guestTabs}
            theme="dark"
          />

          {/* Secondary Type / Format Filter Pills (only when multiple celebrations and films exist) */}
          {hasMultipleCelebrations && filmCount > 0 && (
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              <span className="text-[11px] font-mono text-white/45 uppercase tracking-wider me-1">
                {tg.format}
              </span>
              {[
                { id: 'all', label: `${tg.all} (${activeCelebrationTypeCounts.all})` },
                { id: 'photo', label: `${tg.photos} (${activeCelebrationTypeCounts.photo})` },
                { id: 'video', label: `${tg.videos} (${activeCelebrationTypeCounts.video})` },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setMediaTypeFilter(btn.id as any)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-sans transition-all cursor-pointer ${
                    mediaTypeFilter === btn.id
                      ? 'bg-[#01A8B5] text-[#06090B] font-semibold shadow-[0_6px_18px_-4px_rgba(1,168,181,0.5)]'
                      : 'bg-[#111619] hover:bg-[#182024] text-white/70 border border-white/10'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          )}

          {/* Editorial Masonry Grid (Guest mode: zero hearts, zero notes) */}
          <EditorialMasonryGrid
            items={currentTabMedia}
            onItemClick={handleOpenLightbox}
            chapterLabel={activeTabLabel}
            isGuest={true}
          />
        </section>

        {/* Full-Screen Minimalist Lightbox (Guest mode: video streaming + single downloads, zero print UI) */}
        <PortalLightbox
          items={currentTabMedia}
          currentIndex={lightboxIndex}
          isOpen={isLightboxOpen}
          onClose={handleCloseLightbox}
          onNavigate={handleNavigateLightbox}
          isGuest={true}
        />
      </main>
    </div>
  );
};

export default GuestSanctuaryView;
