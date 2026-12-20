'use client';

import React, { useState, useEffect } from 'react';
import { Copy, Play, Sparkles, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import { PortfolioCarouselModal, PortfolioPostItem } from './PortfolioCarouselModal';
import { useLanguage } from '@/context/LanguageContext';

export interface PortfolioItem {
  id: string;
  title: string;
  location: string;
  year?: string;
  category: 'photography' | 'film' | string;
  image: string;
  aspect?: string;
  tag?: string;
  mediaItemId?: string;
  videoUrl?: string;
  gridClass?: string;
  cardClass?: string;
  media?: Array<{
    url: string;
    type: 'photo' | 'video';
    caption?: string;
    aspectRatio?: string;
  }>;
}

export const portfolioData: PortfolioItem[] = [];

interface PortfolioSectionProps {
  onOpenLightbox?: (item: PortfolioItem) => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({ onOpenLightbox }) => {
  const { t, language } = useLanguage();
  const [filter, setFilter] = useState<string>('all');
  const [posts, setPosts] = useState<PortfolioPostItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedPost, setSelectedPost] = useState<PortfolioPostItem | null>(null);

  // Track expanded state independently per filter tab
  const [expandedTabs, setExpandedTabs] = useState<Record<string, boolean>>({});

  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([
    { id: 'all', name: 'All', slug: 'all' },
    { id: 'photography', name: 'Photography', slug: 'photography' },
    { id: 'films', name: 'Films', slug: 'films' },
  ]);

  // Fetch live portfolio posts from API
  useEffect(() => {
    let isMounted = true;
    fetch('/api/public/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted) return;
        if (data?.posts && Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      })
      .catch((err) => {
        console.warn('Failed to load portfolio posts:', err);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch categories from API
  useEffect(() => {
    fetch('/api/public/work-categories')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.categories && Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories([
            { id: 'all', name: 'All', slug: 'all' },
            ...data.categories.map((c: any) => ({
              id: c.id || c.slug,
              name: c.name,
              slug: c.slug,
            })),
          ]);
        }
      })
      .catch((err) => {
        console.warn('Using preset work categories:', err);
      });
  }, []);

  const getCategoryLabel = (slug: string, fallbackName: string) => {
    const s = slug.toLowerCase();
    if (s === 'all') return t.work.tabs.all;
    if (s === 'photography') return t.work.tabs.photography;
    if (s === 'films' || s === 'film') return t.work.tabs.films;
    if (s.includes('traditional') || s.includes('traditionnel')) return t.work.tabs.traditional;
    if (s.includes('editorial') || s.includes('éditorial')) return t.work.tabs.editorial;
    return fallbackName;
  };

  const filteredPosts = posts.filter((post) => {
    if (filter === 'all' || filter === 'All') return true;
    const itemCat = (post.category || '').toLowerCase().trim().replace(/[\s_]+/g, '-');
    const activeFilter = filter.toLowerCase().trim().replace(/[\s_]+/g, '-');

    if (activeFilter === 'photography' || activeFilter === 'photo') {
      return itemCat === 'photography' || itemCat === 'photo' || itemCat === 'photos';
    }
    if (activeFilter === 'films' || activeFilter === 'film') {
      return (
        itemCat === 'film' ||
        itemCat === 'films' ||
        itemCat === 'video' ||
        itemCat === 'videos' ||
        Boolean(post.videoUrl) ||
        post.media?.some((m) => m.type === 'video')
      );
    }
    if (activeFilter === 'teaser' || activeFilter === 'teasers') {
      return itemCat === 'teaser' || itemCat === 'teasers';
    }
    if (activeFilter === 'reel' || activeFilter === 'reels') {
      return itemCat === 'reel' || itemCat === 'reels';
    }
    if (activeFilter === 'traditional' || activeFilter === 'traditionnel') {
      return itemCat === 'traditional' || itemCat === 'traditionnel';
    }
    if (activeFilter === 'editorial') {
      return itemCat === 'editorial' || itemCat === 'éditorial';
    }

    return itemCat === activeFilter;
  });

  const activeTabKey = filter.toLowerCase();
  const isExpanded = !!expandedTabs[activeTabKey];

  const handleCardClick = (post: PortfolioPostItem) => {
    setSelectedPost(post);
  };

  const handleExpandTab = () => {
    setExpandedTabs((prev) => ({ ...prev, [activeTabKey]: true }));
  };

  const INITIAL_SHARP_COUNT = 8;
  const BLURRED_ROW_COUNT = 4;
  const COLLAPSED_LIMIT = INITIAL_SHARP_COUNT + BLURRED_ROW_COUNT; // 12
  const hasMore = filteredPosts.length > INITIAL_SHARP_COUNT;
  const displayedPosts = isExpanded
    ? filteredPosts
    : filteredPosts.slice(0, COLLAPSED_LIMIT);

  return (
    <section id="work" className="section-pad relative bg-[#090C0E]">
      {/* Anchor alias for #portfolio */}
      <span id="portfolio" className="absolute -top-24 block pointer-events-none" />
      <div className="max-w-7xl mx-auto">
      {/* Section Head with Filter Tabs */}
      <div className="p-head reveal-on-scroll">
        <div className="space-y-2.5 text-start">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.24em] text-[#01A8B5]">
            <span className="w-5 h-[1.5px] bg-[#01A8B5]" />
            <span>
              {language === 'fr'
                ? 'Sélection Cinéma & Photo'
                : language === 'ar'
                ? 'مختارات سينما وفوتوغرافيا'
                : 'Selected Works'}
            </span>
          </div>
          <h2>{t.work.title}</h2>
        </div>
        <div className="p-tabs" aria-label="Portfolio Category Filters">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.slug)}
              className={`p-tab ${filter.toLowerCase() === cat.slug.toLowerCase() ? 'active' : ''}`}
            >
              {getCategoryLabel(cat.slug, cat.name)}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Content or Empty State */}
      {isLoading ? (
        <div className="grid grid-cols-3 lg:grid-cols-4 gap-1.5 sm:gap-2.5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[4/5] bg-[#111619] animate-pulse rounded-lg"
            />
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="py-20 px-6 text-center border border-white/10 rounded-2xl bg-[#111619]/80 max-w-2xl mx-auto my-8 backdrop-blur-md reveal-on-scroll">
          <div className="w-12 h-12 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/30 flex items-center justify-center mx-auto mb-4 text-[#01A8B5]">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-xl sm:text-2xl text-white font-medium tracking-tight">
            {t.work.empty_title}
          </h3>
          <p className="text-xs sm:text-sm text-white/60 mt-2 font-sans max-w-md mx-auto leading-relaxed">
            {t.work.empty_desc}
          </p>
        </div>
      ) : (
        <div className="relative">
          {/* Cinema Portfolio Grid: 3 cols mobile & tablet, 4 cols desktop, 4:5 portrait aspect */}
          <div className="grid grid-cols-3 lg:grid-cols-4 gap-1.5 sm:gap-2.5 reveal-stagger">
            {displayedPosts.map((post, index) => {
              // Desktop has 4 columns:
              // - Rows 1 & 2 (index 0-7) = 8 sharp posts
              // - Row 3 (index 8-11) = 1 blurred row (max 4 posts)
              // Mobile has 3 columns:
              // - Rows 1 & 2 (index 0-5) = 6 sharp posts
              // - Row 3 (index 6-8) = 1 blurred row (3 posts)
              // - Posts index 9-11 are hidden on mobile when collapsed so mobile also has exactly 1 blurred row!
              const isBlurredDesktop = !isExpanded && hasMore && index >= 8;
              const isMobileOnlyBlurred = !isExpanded && hasMore && (index === 6 || index === 7);
              const isMobileHidden = !isExpanded && hasMore && index >= 9;

              const isVideo =
                post.category?.toLowerCase() === 'film' ||
                post.category?.toLowerCase() === 'films' ||
                post.category?.toLowerCase() === 'video' ||
                !!post.videoUrl ||
                post.coverImage?.includes('.mp4') ||
                post.coverImage?.includes('.mov') ||
                post.coverImage?.includes('.webm') ||
                post.media?.some((m) => m.type === 'video');

              const mediaCount = post.media?.length || 1;
              const isCarousel = !isVideo && mediaCount > 1;

              const mediaUrl = post.coverImage || post.media?.[0]?.url || post.videoUrl || '';
              const isMediaVideo =
                mediaUrl.includes('.mp4') ||
                mediaUrl.includes('.mov') ||
                mediaUrl.includes('.webm') ||
                (isVideo && !post.coverImage);

              return (
                <div
                  key={post._id}
                  onClick={() => {
                    if (isBlurredDesktop) {
                      handleExpandTab();
                    } else if (isMobileOnlyBlurred) {
                      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
                        handleCardClick(post);
                      } else {
                        handleExpandTab();
                      }
                    } else {
                      handleCardClick(post);
                    }
                  }}
                  className={clsx(
                    'relative aspect-[4/5] overflow-hidden bg-[#111619] rounded-md sm:rounded-lg border border-white/[0.04] hover:border-[#01A8B5]/45 group select-none transition-all duration-500 hover:shadow-[0_14px_38px_rgba(0,0,0,0.65)] cursor-pointer',
                    isMobileHidden && 'hidden lg:block'
                  )}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isBlurredDesktop) {
                        handleExpandTab();
                      } else if (isMobileOnlyBlurred) {
                        if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
                          handleCardClick(post);
                        } else {
                          handleExpandTab();
                        }
                      } else {
                        handleCardClick(post);
                      }
                    }
                  }}
                  aria-label={post.title}
                >
                  {/* Portrait Video or Image with object-cover */}
                  {isMediaVideo ? (
                    <video
                      src={mediaUrl}
                      poster={post.coverImage && !post.coverImage.includes('.mp4') ? post.coverImage : undefined}
                      muted
                      autoPlay
                      loop
                      playsInline
                      preload="none"
                      className={clsx(
                        'w-full h-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none',
                        isBlurredDesktop
                          ? 'blur-[10px] scale-110 opacity-35 brightness-75'
                          : isMobileOnlyBlurred
                          ? 'blur-[10px] scale-110 opacity-35 brightness-75 lg:blur-0 lg:scale-100 lg:opacity-100 lg:brightness-100 group-hover:scale-[1.07]'
                          : 'group-hover:scale-[1.07]'
                      )}
                    />
                  ) : (
                    <img
                      src={mediaUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 640px) 33vw, (max-width: 1024px) 33vw, 25vw"
                      className={clsx(
                        'w-full h-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                        isBlurredDesktop
                          ? 'blur-[10px] scale-110 opacity-35 brightness-75'
                          : isMobileOnlyBlurred
                          ? 'blur-[10px] scale-110 opacity-35 brightness-75 lg:blur-0 lg:scale-100 lg:opacity-100 lg:brightness-100 group-hover:scale-[1.07]'
                          : 'group-hover:scale-[1.07]'
                      )}
                    />
                  )}

                  {/* Dark subtle hover tint on unblurred items */}
                  {!isBlurredDesktop && (
                    <div
                      className={clsx(
                        'absolute inset-0 bg-gradient-to-t from-[#090C0E]/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none',
                        isMobileOnlyBlurred && 'hidden lg:block'
                      )}
                    />
                  )}

                  {/* Top-Right Cinema Corner Indicator */}
                  {!isBlurredDesktop && (
                    <div
                      className={clsx(
                        'absolute top-2 right-2 sm:top-3 sm:right-3 z-10 pointer-events-none',
                        isMobileOnlyBlurred && 'hidden lg:block'
                      )}
                    >
                      {isVideo ? (
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#090C0E]/75 border border-[#01A8B5]/50 backdrop-blur-md flex items-center justify-center text-[#01A8B5] shadow-lg">
                          <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-[#01A8B5] ml-0.5" />
                        </div>
                      ) : isCarousel ? (
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#090C0E]/75 border border-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-lg">
                          <Copy className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Centered Expand Affordance on Blurred Section (Only 1 Blurred Row) */}
          {!isExpanded && hasMore && (
            <div
              onClick={handleExpandTab}
              className="absolute inset-x-0 bottom-0 h-[38%] sm:h-[35%] flex flex-col items-center justify-center bg-gradient-to-t from-[#090C0E] via-[#090C0E]/88 to-transparent cursor-pointer group z-20"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleExpandTab();
                }}
                className="btn-shine inline-flex items-center gap-2.5 px-7 sm:px-9 py-3 sm:py-3.5 rounded-full bg-[#111619]/95 hover:bg-[#01A8B5] text-white hover:text-[#06090B] border border-[#01A8B5]/60 backdrop-blur-md shadow-[0_12px_36px_rgba(1,168,181,0.3)] text-xs sm:text-sm font-sans font-semibold tracking-wide transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>
                  {language === 'fr'
                    ? `Voir plus (+${filteredPosts.length - INITIAL_SHARP_COUNT})`
                    : language === 'ar'
                    ? `عرض المزيد (+${filteredPosts.length - INITIAL_SHARP_COUNT})`
                    : `See more (+${filteredPosts.length - INITIAL_SHARP_COUNT})`}
                </span>
                <ChevronDown className="w-4 h-4 text-[#01A8B5] group-hover:text-current transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Commission Inquiry Link */}
      <a href="#contact" className="more-link">
        {t.work.inquire_link} <span className="arrow">→</span>
      </a>
      </div>

      {/* Instagram-Style Media-Only Lightbox Modal */}
      <PortfolioCarouselModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
      />
    </section>
  );
};

export default PortfolioSection;
