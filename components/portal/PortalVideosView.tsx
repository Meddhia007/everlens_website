'use client';

import React, { useState, useMemo } from 'react';
import { PortalMediaItem } from './PortalLightbox';
import { CategoryTabs, TabItem } from './CategoryTabs';
import { extractClientGalleryCategories, formatCategoryLabel } from '@/lib/categories';
import { Play, PlayCircle, Download } from 'lucide-react';

interface PortalVideosViewProps {
  videos: PortalMediaItem[];
  onPlayVideo: (video: PortalMediaItem, index: number) => void;
  onDownloadVideo?: (video: PortalMediaItem) => void;
}

export const PortalVideosView: React.FC<PortalVideosViewProps> = ({
  videos,
  onPlayVideo,
  onDownloadVideo,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  // Extract client's own video categories
  const videoCategories = useMemo(() => {
    return extractClientGalleryCategories(videos);
  }, [videos]);

  const hasMultipleCategories = videoCategories.length > 1;

  const videoTabs: TabItem[] = useMemo(() => {
    if (!hasMultipleCategories) return [];
    return [
      { id: 'all', label: 'All Videos' },
      ...videoCategories.map((c) => ({
        id: c.slug,
        label: c.label,
      })),
    ];
  }, [hasMultipleCategories, videoCategories]);

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = { all: videos.length };
    videoCategories.forEach((c) => {
      counts[c.slug] = c.videoCount;
    });
    return counts;
  }, [videos.length, videoCategories]);

  const filteredVideos = useMemo(() => {
    if (!hasMultipleCategories || activeCategory === 'all') return videos;
    return videos.filter((v) => {
      let cat = (v.category || '').toLowerCase().trim();
      if (!cat || cat === 'films') cat = 'mariage';
      return cat === activeCategory;
    });
  }, [videos, hasMultipleCategories, activeCategory]);

  // Helper to format clean display title from filename
  const formatVideoTitle = (filename: string, index: number) => {
    const clean = filename
      .replace(/\.(mp4|mov|m4v|webm)$/i, '')
      .replace(/[_-]+/g, ' ')
      .trim();

    // If generic or raw camera name, give a clean luxury title
    if (/^(dsc|img|clip|video|[0-9]+)/i.test(clean) || !clean) {
      return index === 0 ? 'Wedding Film' : index === 1 ? 'Wedding Teaser' : `Wedding Video #${index + 1}`;
    }
    return clean;
  };

  return (
    <div className="space-y-8 text-left animate-hero-content">
      {/* Header */}
      <div className="space-y-1.5 border-b border-[#F4F7F8]/10 pb-6">
        <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F7F8] font-medium tracking-tight">
          Videos
        </h2>
        <p className="text-sm font-sans text-[#F4F7F8]/60">
          {filteredVideos.length} {filteredVideos.length === 1 ? 'video' : 'videos'}
          {hasMultipleCategories && activeCategory !== 'all' && (
            <span> in {formatCategoryLabel(activeCategory)}</span>
          )}
        </p>
      </div>

      {/* Category Tabs (if client has videos across multiple celebrations) */}
      {hasMultipleCategories && (
        <CategoryTabs
          activeTab={activeCategory}
          onSelectTab={setActiveCategory}
          counts={tabCounts}
          tabs={videoTabs}
          theme="dark"
        />
      )}

      {/* Videos List / Empty State */}
      {filteredVideos.length === 0 ? (
        <div className="py-20 text-center space-y-3 border border-[#F4F7F8]/10 rounded-xs bg-[#111619]/60 p-8">
          <div className="w-12 h-12 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/20 flex items-center justify-center text-[#01A8B5] mx-auto">
            <PlayCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-xl text-[#F4F7F8] font-medium">No videos found</h3>
            <p className="text-xs sm:text-sm font-sans text-[#F4F7F8]/60 max-w-sm mx-auto leading-relaxed">
              {hasMultipleCategories && activeCategory !== 'all'
                ? `No videos cataloged under ${formatCategoryLabel(activeCategory)} yet.`
                : 'Your wedding videos will appear here when they are ready.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredVideos.map((video, index) => {
            const title = formatVideoTitle(video.originalFilename, index);

            return (
              <div
                key={video._id}
                className="group bg-[#111619] border border-[#F4F7F8]/10 rounded-xs overflow-hidden flex flex-col justify-between hover:border-[#01A8B5]/30 transition-all duration-300 shadow-lg"
              >
                {/* Large Video Frame with Center Play Button */}
                <div
                  onClick={() => onPlayVideo(video, index)}
                  className="relative aspect-[16/9] bg-[#0E1A1E] overflow-hidden cursor-pointer flex items-center justify-center"
                >
                  {video.thumbnailUrl ? (
                    <img
                      src={video.thumbnailUrl}
                      alt={title}
                      loading="lazy"
                      className="w-full h-full object-cover opacity-85 group-hover:scale-102 transition-transform duration-500"
                    />
                  ) : video.url ? (
                    <video
                      src={video.url}
                      className="w-full h-full object-cover opacity-85 group-hover:scale-102 transition-transform duration-500 pointer-events-none"
                      preload="none"
                    />
                  ) : null}

                  {/* Dark Cinematic Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/40 group-hover:via-black/20 transition-colors pointer-events-none" />

                  {/* Prominent Play Button */}
                  <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#01A8B5] text-[#090C0E] flex items-center justify-center shadow-2xl transition-all duration-300 group-hover:scale-110 group-hover:bg-[#F4F7F8]">
                    <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
                  </div>

                  {/* Top Badges: Category & Video Format */}
                  <div className="absolute top-4 left-4 flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-1 rounded-full bg-[#01A8B5]/20 border border-[#01A8B5]/40 text-[#01A8B5] text-[10px] uppercase font-mono tracking-widest font-semibold backdrop-blur-xs">
                      {formatCategoryLabel(video.category)}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-[#F4F7F8]/80 text-[10px] uppercase font-sans tracking-widest">
                      4K Video
                    </span>
                  </div>
                </div>

                {/* Video Info Bar */}
                <div className="p-5 flex items-center justify-between border-t border-[#F4F7F8]/10 bg-[#111619]">
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl text-[#F4F7F8] font-medium">
                      {title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {onDownloadVideo && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDownloadVideo(video);
                        }}
                        className="p-2 text-[#F4F7F8]/60 hover:text-[#01A8B5] hover:bg-white/5 rounded-xs transition-colors cursor-pointer"
                        title="Download Video"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onPlayVideo(video, index)}
                      className="px-4 py-1.5 bg-[#01A8B5]/10 hover:bg-[#01A8B5] text-[#01A8B5] hover:text-[#090C0E] border border-[#01A8B5]/30 rounded-xs text-xs font-medium tracking-wide transition-colors cursor-pointer"
                    >
                      Watch
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PortalVideosView;
