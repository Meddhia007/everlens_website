'use client';

import React from 'react';
import { Image as ImageIcon, PlayCircle, BookOpen, ArrowRight, Check, Package, FileText, Sparkles, Wallet } from 'lucide-react';
import { formatEditorialDate } from '@/lib/date';
import { PortalPackData, PortalPaymentData } from './PortalContractPackView';

import { GalleryCategoryMeta } from '@/lib/categories';

export type ProductionStage =
  | 'files_uploaded'
  | 'editing_photos'
  | 'photos_ready'
  | 'editing_film'
  | 'film_ready'
  | 'album_production'
  | 'delivered';

interface StageDefinition {
  key: ProductionStage;
  label: string;
  description: string;
}

const PRODUCTION_STAGES: StageDefinition[] = [
  {
    key: 'files_uploaded',
    label: 'Files Uploaded',
    description: 'All raw photos and footage safely backed up in the studio.',
  },
  {
    key: 'editing_photos',
    label: 'Editing your photos',
    description: 'Color grading, editorial curation, and artistic retouches underway.',
  },
  {
    key: 'photos_ready',
    label: 'Photos Ready',
    description: 'Your complete photo collection is polished and ready to view.',
  },
  {
    key: 'editing_film',
    label: 'Editing your film',
    description: 'Cinematic storytelling, sound design, and color grading in progress.',
  },
  {
    key: 'film_ready',
    label: 'Film Ready',
    description: 'Cinematic teaser, highlight film, and feature film completed.',
  },
  {
    key: 'album_production',
    label: 'Album in Production',
    description: 'Layout printing, handcrafted binding, and archival cover embossing.',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    description: 'All final media, films, and physical albums fully delivered.',
  },
];

interface PortalHomeViewProps {
  coupleNames: string;
  weddingDate?: string;
  heroImageUrl?: string | null;
  photoCount: number;
  videoCount: number;
  albumCount: number;
  maxAlbumCap?: number;
  productionStage?: ProductionStage;
  stageHistory?: Array<{ stage: string; reachedAt: string }>;
  selectedPacks?: PortalPackData[];
  payment?: PortalPaymentData | null;
  contractCount?: number;
  clientCategories?: GalleryCategoryMeta[];
  onSelectCategory?: (categorySlug: string) => void;
  onViewPhotos: () => void;
  onWatchVideos: () => void;
  onViewAlbum: () => void;
  onViewContract: () => void;
}

export const PortalHomeView: React.FC<PortalHomeViewProps> = ({
  coupleNames,
  weddingDate,
  heroImageUrl,
  photoCount,
  videoCount,
  albumCount,
  maxAlbumCap = 50,
  productionStage = 'files_uploaded',
  stageHistory = [],
  selectedPacks = [],
  payment = null,
  contractCount = 0,
  clientCategories = [],
  onSelectCategory,
  onViewPhotos,
  onWatchVideos,
  onViewAlbum,
  onViewContract,
}) => {
  const fallbackHero =
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80';
  const displayCover = heroImageUrl || fallbackHero;
  const formattedDate = weddingDate ? formatEditorialDate(weddingDate) : '12 May 2024';

  const currentStageIndex = Math.max(
    0,
    PRODUCTION_STAGES.findIndex((s) => s.key === productionStage)
  );

  const historyMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    (stageHistory || []).forEach((h) => {
      map[h.stage] = h.reachedAt;
    });
    return map;
  }, [stageHistory]);

  return (
    <div className="space-y-12 animate-hero-content text-left">
      {/* 1. Cinematic Hero Section */}
      <div className="relative rounded-xs overflow-hidden min-h-[460px] sm:min-h-[520px] lg:min-h-[560px] flex items-end p-6 sm:p-10 lg:p-14 border border-[#F4F7F8]/10 shadow-2xl">
        {/* Background Image */}
        <img
          src={displayCover}
          alt={coupleNames}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none brightness-90"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/portfolio/images/ayoub-dorsaf-golden.jpg';
          }}
        />

        {/* Cinematic Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#090C0E] via-[#090C0E]/60 to-black/30 pointer-events-none" />

        {/* Hero Content */}
        <div className="relative z-10 space-y-4 max-w-2xl">
          <p className="text-xs sm:text-sm font-sans tracking-[0.2em] uppercase text-[#01A8B5] font-medium">
            {formattedDate}
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#F4F7F8] font-medium tracking-tight leading-[1.08]">
            {coupleNames}
          </h1>

          <p className="font-serif italic text-base sm:text-lg text-[#F4F7F8]/85 pt-1">
            &ldquo;Your wedding memories, beautifully preserved.&rdquo;
          </p>

          {/* Primary Action Buttons */}
          <div className="pt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onViewPhotos}
              className="px-7 py-3 bg-[#01A8B5] hover:bg-[#F4F7F8] text-[#090C0E] font-semibold text-xs sm:text-sm tracking-wide rounded-xs transition-colors cursor-pointer shadow-md select-none"
            >
              View Photos
            </button>

            {videoCount > 0 && (
              <button
                type="button"
                onClick={onWatchVideos}
                className="px-7 py-3 border border-[#F4F7F8]/30 hover:border-[#01A8B5] hover:text-[#01A8B5] bg-black/30 backdrop-blur-xs text-[#F4F7F8] font-medium text-xs sm:text-sm tracking-wide rounded-xs transition-colors cursor-pointer select-none"
              >
                Watch Videos
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Production Status Tracker */}
      <div className="bg-[#111619] border border-[#F4F7F8]/10 rounded-xs p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4F7F8]/10 pb-5">
          <div className="space-y-1">
            <p className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#01A8B5] font-semibold">
              Production Timeline
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#F4F7F8] font-medium tracking-tight">
              {PRODUCTION_STAGES[currentStageIndex]?.label || 'In Production'}
            </h2>
            <p className="text-xs sm:text-sm font-sans text-[#F4F7F8]/65">
              {PRODUCTION_STAGES[currentStageIndex]?.description}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#182024] border border-[#01A8B5]/30 text-xs font-sans text-[#F4F7F8] self-start sm:self-auto shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#01A8B5] animate-pulse" />
            <span className="text-[#F4F7F8]/60">Stage:</span>
            <span className="font-medium text-[#01A8B5]">
              {currentStageIndex + 1} of {PRODUCTION_STAGES.length}
            </span>
          </div>
        </div>

        {/* Stepper Steps (Responsive, horizontal scroll on mobile) */}
        <div className="overflow-x-auto pb-2 scrollbar-none">
          <div className="flex items-start min-w-[700px] justify-between relative pt-1">
            {PRODUCTION_STAGES.map((stage, idx) => {
              const isPast = idx < currentStageIndex;
              const isCurrent = idx === currentStageIndex;
              const isDelivered = productionStage === 'delivered';
              const isCompleted = isPast || (isDelivered && isCurrent);
              const reachedDate = historyMap[stage.key];

              return (
                <div
                  key={stage.key}
                  className="flex-1 flex flex-col items-center text-center relative px-2 group"
                >
                  {/* Horizontal Line Connector */}
                  {idx < PRODUCTION_STAGES.length - 1 && (
                    <div
                      className={`absolute top-4 left-1/2 w-full h-[2px] -z-0 transition-colors ${
                        idx < currentStageIndex ? 'bg-[#01A8B5]' : 'bg-[#F4F7F8]/10'
                      }`}
                    />
                  )}

                  {/* Step Icon / Circle */}
                  <div
                    className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
                      isCompleted
                        ? 'bg-[#01A8B5] text-[#090C0E] shadow-md'
                        : isCurrent
                        ? 'bg-[#111619] text-[#01A8B5] border-2 border-[#01A8B5] ring-4 ring-[#01A8B5]/20'
                        : 'bg-[#182024] text-[#F4F7F8]/40 border border-[#F4F7F8]/15'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </div>

                  {/* Label and Timestamp */}
                  <div className="pt-3 space-y-1">
                    <p
                      className={`text-xs font-sans leading-tight transition-colors ${
                        isCurrent
                          ? 'text-[#01A8B5] font-semibold'
                          : isCompleted
                          ? 'text-[#F4F7F8] font-medium'
                          : 'text-[#F4F7F8]/40'
                      }`}
                    >
                      {stage.label}
                    </p>
                    {reachedDate && (
                      <p className="text-[10px] font-sans text-[#F4F7F8]/45">
                        {new Date(reachedDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Celebration Chapters Breakdown (Only this couple's celebrations) */}
      {clientCategories && clientCategories.length > 1 && (
        <div className="bg-[#111619] border border-[#F4F7F8]/10 rounded-xs p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F4F7F8]/10 pb-4">
            <div>
              <p className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#01A8B5] font-semibold">
                Your Celebrations
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#F4F7F8] font-medium tracking-tight">
                Celebration Chapters
              </h2>
            </div>
            <p className="text-xs text-[#F4F7F8]/60 font-sans">
              {clientCategories.length} celebration events documented in your collection
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {clientCategories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  if (onSelectCategory) {
                    onSelectCategory(cat.slug);
                  } else {
                    onViewPhotos();
                  }
                }}
                className="group p-5 bg-[#111619] hover:bg-[#161D21] border border-white/5 hover:border-[#01A8B5]/40 rounded-xs text-left flex flex-col justify-between space-y-4 transition-all duration-200 cursor-pointer shadow-sm select-none"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg text-[#F4F7F8] group-hover:text-[#01A8B5] transition-colors font-medium">
                      {cat.label}
                    </h3>
                    <span className="w-2 h-2 rounded-full bg-[#01A8B5]/40 group-hover:bg-[#01A8B5] transition-colors" />
                  </div>
                  <p className="text-xs font-sans text-[#F4F7F8]/50">
                    {cat.photoCount > 0 && `${cat.photoCount} photos`}
                    {cat.photoCount > 0 && cat.videoCount > 0 && ' · '}
                    {cat.videoCount > 0 && `${cat.videoCount} ${cat.videoCount === 1 ? 'film' : 'films'}`}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-sans text-[#01A8B5] font-medium">
                  <span>View Chapter</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. Three Clean Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Photos Card */}
        <div
          onClick={onViewPhotos}
          className="group bg-[#111619] border border-[#F4F7F8]/10 hover:border-[#01A8B5]/40 rounded-xs p-6 sm:p-7 flex flex-col justify-between space-y-6 transition-all duration-300 cursor-pointer shadow-sm"
        >
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/20 flex items-center justify-center text-[#01A8B5] group-hover:scale-105 transition-transform">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-xl sm:text-2xl text-[#F4F7F8] font-medium">Photos</h3>
              <p className="text-sm font-sans text-[#01A8B5] font-medium">
                {photoCount} {photoCount === 1 ? 'Photograph' : 'Photographs'}
              </p>
              <p className="text-xs sm:text-sm font-sans text-[#F4F7F8]/60 leading-relaxed pt-1">
                Your complete wedding day captured in timeless editorial photographs.
              </p>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-1.5 text-xs font-sans text-[#F4F7F8]/70 group-hover:text-[#01A8B5] transition-colors">
            <span>Open Gallery</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </div>
        </div>

        {/* Videos Card */}
        <div
          onClick={videoCount > 0 ? onWatchVideos : undefined}
          className={`group bg-[#111619] border border-[#F4F7F8]/10 rounded-xs p-6 sm:p-7 flex flex-col justify-between space-y-6 transition-all duration-300 shadow-sm ${
            videoCount > 0 ? 'hover:border-[#01A8B5]/40 cursor-pointer' : 'opacity-85'
          }`}
        >
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/20 flex items-center justify-center text-[#01A8B5] group-hover:scale-105 transition-transform">
              <PlayCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-xl sm:text-2xl text-[#F4F7F8] font-medium">Videos</h3>
              <p className="text-sm font-sans text-[#01A8B5] font-medium">
                {videoCount} {videoCount === 1 ? 'Video' : 'Videos'}
              </p>
              <p className="text-xs sm:text-sm font-sans text-[#F4F7F8]/60 leading-relaxed pt-1">
                {videoCount > 0
                  ? 'Cinematic moments, wedding film highlights, and vows in motion.'
                  : 'Your wedding videos will appear here when they are ready.'}
              </p>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-1.5 text-xs font-sans text-[#F4F7F8]/70 group-hover:text-[#01A8B5] transition-colors">
            <span>{videoCount > 0 ? 'Watch Videos' : 'Coming Soon'}</span>
            {videoCount > 0 && (
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            )}
          </div>
        </div>

        {/* Album Card */}
        <div
          onClick={onViewAlbum}
          className="group bg-[#111619] border border-[#F4F7F8]/10 hover:border-[#01A8B5]/40 rounded-xs p-6 sm:p-7 flex flex-col justify-between space-y-6 transition-all duration-300 cursor-pointer shadow-sm"
        >
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/20 flex items-center justify-center text-[#01A8B5] group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-xl sm:text-2xl text-[#F4F7F8] font-medium">Album</h3>
              <p className="text-sm font-sans text-[#01A8B5] font-medium">
                {albumCount} / {maxAlbumCap} Selected
              </p>
              <p className="text-xs sm:text-sm font-sans text-[#F4F7F8]/60 leading-relaxed pt-1">
                Curate your favorite photographs for your handcrafted wedding album.
              </p>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-1.5 text-xs font-sans text-[#F4F7F8]/70 group-hover:text-[#01A8B5] transition-colors">
            <span>View Album</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </div>

      {/* 5. Your Wedding Pack(s) & Studio Contract Card */}
      <div
        onClick={onViewContract}
        className="group bg-[#111619] border border-[#F4F7F8]/10 hover:border-[#01A8B5]/45 rounded-xs p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all duration-300 cursor-pointer shadow-sm"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/25 flex items-center justify-center text-[#01A8B5] shrink-0 group-hover:scale-105 transition-transform">
            {selectedPacks.length === 1 && selectedPacks[0]?.type === 'custom' ? (
              <Sparkles className="w-5 h-5" />
            ) : (
              <Package className="w-5 h-5" />
            )}
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#01A8B5] font-semibold">
                {selectedPacks.length > 1
                  ? `${selectedPacks.length} Booked Wedding Packs`
                  : selectedPacks[0]?.type === 'custom'
                  ? 'Personalized Pack'
                  : 'Your Wedding Pack'}
              </span>
              {payment && (payment.finalPrice !== undefined || payment.advancePaid !== undefined) && (() => {
                const curr = payment.currency || 'DT';
                const rem = Math.max(0, (payment.finalPrice ?? 0) - (payment.advancePaid ?? 0));
                const paid = typeof payment.finalPrice === 'number' && payment.finalPrice > 0 && rem === 0;
                return (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-mono ${
                      paid
                        ? 'bg-[#01A8B5]/15 border-[#01A8B5]/40 text-[#01A8B5]'
                        : 'bg-amber-500/10 border-amber-500/35 text-amber-300'
                    }`}
                  >
                    <Wallet className="w-3 h-3" />
                    <span>
                      {payment.finalPrice !== undefined
                        ? `${payment.finalPrice.toLocaleString('fr-FR')} ${curr}`
                        : ''}
                      {paid ? ' · Soldé' : ` · Reste: ${rem.toLocaleString('fr-FR')} ${curr}`}
                    </span>
                  </span>
                );
              })()}
            </div>

            <h3 className="font-serif text-xl sm:text-2xl text-[#F4F7F8] font-medium">
              {selectedPacks.length === 0
                ? 'Package & Studio Contract'
                : selectedPacks.length === 1
                ? `${selectedPacks[0].title}${selectedPacks[0].eventLabel ? ` · ${selectedPacks[0].eventLabel}` : ''}`
                : selectedPacks
                    .map((p) => (p.eventLabel ? `${p.title} (${p.eventLabel})` : p.title))
                    .join(' + ')}
            </h3>

            {selectedPacks.length > 1 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {selectedPacks.map((p, idx) => (
                  <span
                    key={`${p.title}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#182024] border border-[#01A8B5]/25 text-[11px] font-sans text-[#F4F7F8]/85"
                  >
                    <span className="font-medium text-[#01A8B5]">{p.title}</span>
                    {p.eventLabel && (
                      <span className="text-[#F4F7F8]/60">· {p.eventLabel}</span>
                    )}
                  </span>
                ))}
              </div>
            )}

            <p className="text-xs sm:text-sm font-sans text-[#F4F7F8]/60 flex flex-wrap items-center gap-x-3 gap-y-1">
              {selectedPacks.length === 1 && selectedPacks[0]?.subtitle && (
                <span>{selectedPacks[0].subtitle}</span>
              )}
              <span className="inline-flex items-center gap-1 text-[#01A8B5]">
                <FileText className="w-3.5 h-3.5" />
                {contractCount > 0
                  ? `${contractCount} contract ${contractCount === 1 ? 'document' : 'documents'} available`
                  : 'View pack & contract details'}
              </span>
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xs bg-[#182024] group-hover:bg-[#01A8B5] border border-[#01A8B5]/35 text-xs font-semibold text-[#F4F7F8] group-hover:text-[#090C0E] transition-colors self-start md:self-auto shrink-0">
          <span>View Pack &amp; Contract</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </div>
  );
};

export default PortalHomeView;
