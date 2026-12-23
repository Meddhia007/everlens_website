'use client';

import React from 'react';
import { PortalMediaItem } from './PortalLightbox';
import { Play, Film, Image as ImageIcon, Download, Flag } from 'lucide-react';
import { HeartToggle } from './HeartToggle';
import { useLanguage } from '@/context/LanguageContext';
import { appTranslations } from '@/lib/app-translations';

interface EditorialMasonryGridProps {
  items: PortalMediaItem[];
  onItemClick: (index: number) => void;
  chapterLabel: string;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  notes?: Record<string, string>;
  onUpdateNote?: (id: string, note: string) => void;
  locked?: boolean;
  isCapReached?: boolean;
  onCapReachedNotice?: () => void;
  isGuest?: boolean;
  onCommentPhoto?: (item: PortalMediaItem) => void;
}

export const EditorialMasonryGrid: React.FC<EditorialMasonryGridProps> = ({
  items,
  onItemClick,
  chapterLabel,
  selectedIds = new Set(),
  onToggleSelect,
  notes = {},
  onUpdateNote,
  locked = false,
  isCapReached = false,
  onCapReachedNotice,
  isGuest = false,
  onCommentPhoto,
}) => {
  const { language } = useLanguage();
  const tp = appTranslations[language].portal;

  if (items.length === 0) {
    const isVideoSection =
      chapterLabel.toLowerCase().includes('video') ||
      chapterLabel.toLowerCase().includes('vidéo') ||
      chapterLabel.toLowerCase().includes('film') ||
      chapterLabel.includes('فيديو');
    return (
      <div
        className={`py-20 text-center space-y-2 rounded-[14px] ${
          isGuest
            ? 'border border-white/10 bg-[#111619]/60'
            : 'border border-[#F4F7F8]/10 bg-[#111619]/60'
        }`}
      >
        <p className="font-serif text-lg text-[#F4F7F8]/80">
          {isVideoSection ? tp.noVideosYet : tp.noPhotosYet}
        </p>
        <p className="text-xs font-sans max-w-sm mx-auto leading-relaxed text-[#F4F7F8]/45">
          {isGuest
            ? isVideoSection
              ? tp.guestVideosReady
              : tp.guestPhotosReady
            : tp.clientMemoriesReady}
        </p>
      </div>
    );
  }

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 sm:gap-8 space-y-6 sm:space-y-8">
      {items.map((item, index) => {
        const isSelected = !isGuest && selectedIds.has(item._id);
        const currentNote = notes[item._id] ?? item.printNote ?? '';
        const directDownloadHref = item.downloadUrl || `/api/portal/media/${item._id}/download`;

        return (
          <div
            key={item._id}
            onClick={() => onItemClick(index)}
            className="break-inside-avoid group cursor-pointer select-none space-y-2.5 pb-2"
          >
            {/* Image Container with natural proportions and quiet hover lift */}
            <div
              className={`relative rounded-[14px] overflow-hidden bg-[#111619] card-lift transition-all duration-300 group-hover:brightness-105 ${
                item.type === 'video' ? 'aspect-[16/9]' : ''
              } ${
                isSelected ? 'ring-2 ring-[#01A8B5] ring-offset-2 ring-offset-[#090C0E]' : ''
              }`}
            >
              {/* Top-left action buttons (direct single-item download, comment/flag issue) */}
              <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                <a
                  href={directDownloadHref}
                  download={item.originalFilename}
                  onClick={(e) => e.stopPropagation()}
                  className="w-8 h-8 rounded-full bg-black/65 hover:bg-black/90 backdrop-blur-xs text-white hover:text-[#01A8B5] flex items-center justify-center transition-colors shadow-md cursor-pointer"
                  title={item.type === 'video' ? tp.downloadVideo : tp.downloadPhoto}
                  aria-label={item.type === 'video' ? tp.downloadVideo : tp.downloadPhoto}
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
                {!isGuest && item.type === 'photo' && onCommentPhoto && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCommentPhoto(item);
                    }}
                    className="w-8 h-8 rounded-full bg-black/65 hover:bg-black/90 backdrop-blur-xs text-white hover:text-[#01A8B5] flex items-center justify-center transition-colors shadow-md cursor-pointer"
                    title={tp.flagIssue}
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Heart / Select Toggle Overlay on top-right for Photos */}
              {!isGuest && item.type === 'photo' && onToggleSelect && !locked && (
                <div className="absolute top-3 right-3 z-20">
                  <HeartToggle
                    isSelected={isSelected}
                    onToggle={() => onToggleSelect(item._id)}
                    isCapReached={isCapReached}
                    onCapReachedNotice={onCapReachedNotice}
                    disabled={locked}
                  />
                </div>
              )}

              {item.type === 'video' ? (
                /* Film item */
                <div className="w-full h-full bg-[#0E1A1E] flex items-center justify-center relative">
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.originalFilename}
                      loading="lazy"
                      className="w-full h-full object-cover opacity-80"
                    />
                  ) : item.url ? (
                    <video
                      src={item.url}
                      className="w-full h-full object-cover opacity-75 pointer-events-none"
                      preload="none"
                    />
                  ) : null}

                  {/* Subtle Dark Film Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                  {/* Quiet Film Play Affordance */}
                  <div className="relative z-10 w-12 h-12 rounded-full bg-[#01A8B5] text-[#090C0E] flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105 active:scale-[0.97]">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>

                  {/* Bottom Film Badge */}
                  <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 text-[#F4F7F8]/90 text-[11px] font-sans">
                    <Film className="w-3.5 h-3.5 text-[#01A8B5]" />
                    <span className="font-medium">{tp.weddingVideo}</span>
                  </div>
                </div>
              ) : item.url ? (
                /* Photo thumbnail - Natural Aspect Ratio */
                <img
                  src={item.url || '/portfolio/images/bridal-veil.jpg'}
                  alt="Wedding photograph"
                  loading="lazy"
                  className="w-full h-auto block object-cover rounded-[14px] transition-opacity duration-300"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/portfolio/images/bridal-veil.jpg';
                  }}
                />
              ) : (
                /* Fallback Placeholder */
                <div className="w-full aspect-[4/5] flex flex-col items-center justify-center space-y-2 p-4 text-center text-[#F4F7F8]/30">
                  <ImageIcon className="w-6 h-6 text-[#F4F7F8]/25" />
                  <span className="text-[11px] font-sans text-[#F4F7F8]/40">
                    {tp.photograph}
                  </span>
                </div>
              )}
            </div>

            {/* Optional Print Note Underline Field: Appears ONLY on selected photos */}
            {!isGuest && item.type === 'photo' && isSelected && !locked && onUpdateNote && (
              <div
                className="pt-1 px-1 text-start animate-in fade-in duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 shrink-0 font-medium">
                    {tp.noteLabel}
                  </span>
                  <input
                    type="text"
                    defaultValue={currentNote}
                    key={currentNote}
                    onBlur={(e) => onUpdateNote(item._id, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        (e.target as HTMLInputElement).blur();
                      }
                    }}
                    placeholder={tp.notePlaceholder}
                    className="flex-1 bg-transparent border-b border-cream/20 focus:border-amber-400 text-xs py-1 px-0.5 text-cream placeholder:text-cream/35 outline-none transition-colors font-sans"
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default EditorialMasonryGrid;
