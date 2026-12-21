'use client';

import React, { useState } from 'react';
import {
  Package,
  Sparkles,
  FileText,
  Image as ImageIcon,
  Check,
  Eye,
  Download,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ShieldCheck,
  Calendar,
  Wallet,
  CheckCircle2,
} from 'lucide-react';

export interface PortalPackData {
  type: 'standard' | 'custom';
  packId?: string;
  eventLabel?: string;
  title: string;
  subtitle?: string;
  features: string[];
  notes?: string;
}

export interface PortalPaymentData {
  finalPrice?: number;
  advancePaid?: number;
  currency?: string;
}

export interface PortalContractFile {
  _id: string;
  filename: string;
  contentType: string;
  fileType: 'pdf' | 'image';
  size?: number;
  uploadedAt: string;
  viewUrl: string;
  downloadUrl: string;
}

interface PortalContractPackViewProps {
  coupleNames: string;
  selectedPacks: PortalPackData[];
  payment?: PortalPaymentData | null;
  contractFiles: PortalContractFile[];
  photoLimit: number;
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatAmount(amount?: number, currency: string = 'DT'): string {
  if (amount === undefined || amount === null || isNaN(amount)) return `0 ${currency}`;
  return `${amount.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} ${currency}`;
}

export const PortalContractPackView: React.FC<PortalContractPackViewProps> = ({
  coupleNames,
  selectedPacks,
  payment = null,
  contractFiles,
  photoLimit,
}) => {
  const [previewFile, setPreviewFile] = useState<PortalContractFile | null>(null);
  const imageFiles = contractFiles.filter((f) => f.fileType === 'image');
  const packs = Array.isArray(selectedPacks) ? selectedPacks : [];

  const hasPayment =
    payment && (payment.finalPrice !== undefined || payment.advancePaid !== undefined);
  const currency = payment?.currency || 'DT';
  const finalPrice = payment?.finalPrice ?? 0;
  const advancePaid = payment?.advancePaid ?? 0;
  const remainingAmount = Math.max(0, finalPrice - advancePaid);
  const isFullyPaid =
    typeof payment?.finalPrice === 'number' && payment.finalPrice > 0 && remainingAmount === 0;
  const paidPercent =
    finalPrice > 0 ? Math.min(100, Math.round((advancePaid / finalPrice) * 100)) : 0;

  const handleNavigateImage = (dir: -1 | 1) => {
    if (!previewFile || previewFile.fileType !== 'image' || imageFiles.length < 2) return;
    const currentIdx = imageFiles.findIndex((f) => f._id === previewFile._id);
    if (currentIdx === -1) return;
    const nextIdx = (currentIdx + dir + imageFiles.length) % imageFiles.length;
    setPreviewFile(imageFiles[nextIdx]);
  };

  return (
    <section className="space-y-10 animate-hero-content text-left">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#F4F7F8]/10 pb-6">
        <div className="space-y-1.5">
          <p className="text-[11px] font-sans tracking-[0.2em] uppercase text-[#01A8B5] font-semibold">
            Booking Summary &amp; Documents
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F7F8] font-medium tracking-tight">
            Pack &amp; Contract
          </h2>
          <p className="text-sm font-sans text-[#F4F7F8]/60">
            Your selected wedding package details, payment summary, and signed studio contract for {coupleNames}.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xs bg-[#111619] border border-[#F4F7F8]/10 text-xs font-sans text-[#F4F7F8]/70 self-start sm:self-auto shrink-0">
          <BookOpen className="w-3.5 h-3.5 text-[#01A8B5]" />
          <span>Album Selection Limit:</span>
          <strong className="text-[#F4F7F8]">{photoLimit} photos</strong>
        </div>
      </div>

      {/* 1. CHOSEN / PERSONALIZED PACK(S) */}
      {packs.length === 0 ? (
        <div className="bg-[#111619] border border-[#F4F7F8]/10 rounded-xs p-6 sm:p-8 space-y-3 shadow-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/30 text-[11px] font-sans uppercase tracking-wider text-[#01A8B5] font-semibold">
            <Package className="w-3.5 h-3.5" />
            <span>Wedding Package</span>
          </div>
          <h3 className="font-serif text-2xl text-[#F4F7F8] font-medium">
            Wedding Package Details
          </h3>
          <p className="text-xs sm:text-sm font-sans text-[#F4F7F8]/55">
            Your package details will appear here once finalized by DNA Weddings.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {packs.length > 1 && (
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-[#01A8B5]">
                {packs.length} Booked Wedding Packs
              </span>
              <span className="text-xs font-sans text-[#F4F7F8]/55">
                Multi-night / Multi-celebration coverage
              </span>
            </div>
          )}

          {packs.map((pack, packIdx) => (
            <div
              key={`${pack.title}-${packIdx}`}
              className="bg-[#111619] border border-[#F4F7F8]/10 rounded-xs p-6 sm:p-8 space-y-6 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#F4F7F8]/10 pb-5">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/30 text-[11px] font-sans uppercase tracking-wider text-[#01A8B5] font-semibold">
                      {pack.type === 'custom' ? (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Personalized Pack</span>
                        </>
                      ) : (
                        <>
                          <Package className="w-3.5 h-3.5" />
                          <span>Chosen Wedding Pack</span>
                        </>
                      )}
                    </div>

                    {pack.eventLabel && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#182024] border border-[#F4F7F8]/15 text-[11px] font-sans uppercase tracking-wider text-[#F4F7F8] font-medium">
                        <Calendar className="w-3 h-3 text-[#01A8B5]" />
                        <span>{pack.eventLabel}</span>
                      </span>
                    )}

                    {packs.length > 1 && (
                      <span className="text-[11px] font-mono text-[#F4F7F8]/45">
                        Pack {packIdx + 1} of {packs.length}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#F4F7F8] font-medium tracking-tight">
                      {pack.title}
                    </h3>
                    {pack.subtitle && (
                      <p className="text-sm font-sans text-[#F4F7F8]/65 mt-0.5">
                        {pack.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Included Deliverables */}
              {pack.features && pack.features.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-[#01A8B5]">
                    Included in This Pack
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {pack.features.map((feature, idx) => (
                      <div
                        key={`${feature}-${idx}`}
                        className="flex items-start gap-2.5 p-3 rounded-xs bg-[#182024]/70 border border-[#F4F7F8]/[0.06]"
                      >
                        <div className="w-5 h-5 rounded-full bg-[#01A8B5]/15 border border-[#01A8B5]/30 flex items-center justify-center text-[#01A8B5] shrink-0 mt-0.5">
                          <Check className="w-3 h-3 stroke-[2.5]" />
                        </div>
                        <span className="text-sm font-sans text-[#F4F7F8]/90 leading-snug">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pack Notes */}
              {pack.notes && (
                <div className="p-4 rounded-xs bg-[#182024]/50 border-l-2 border-[#01A8B5] space-y-1">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#01A8B5]">
                    Studio Notes &amp; Details
                  </span>
                  <p className="text-sm font-sans text-[#F4F7F8]/80 whitespace-pre-line leading-relaxed">
                    {pack.notes}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 1b. UNIFIED PAYMENT SUMMARY (Prix Final / Avance / Reste à Payer) */}
      {hasPayment && (
        <div className="bg-[#111619] border border-[#01A8B5]/25 rounded-xs p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4F7F8]/10 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#01A8B5]">
                <Wallet className="w-4 h-4" />
                <span className="text-[11px] font-sans tracking-[0.2em] uppercase font-semibold">
                  Paiement &amp; Solde
                </span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#F4F7F8] font-medium tracking-tight">
                Récapitulatif Financier
              </h3>
            </div>

            {isFullyPaid ? (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#01A8B5]/15 border border-[#01A8B5]/40 text-xs font-semibold text-[#01A8B5] self-start sm:self-auto shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                <span>Soldé</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/35 text-xs font-medium text-amber-300 self-start sm:self-auto shrink-0">
                <span>Reste à payer: {formatAmount(remainingAmount, currency)}</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Prix Final */}
            <div className="p-5 rounded-xs bg-[#182024] border border-[#F4F7F8]/10 space-y-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#F4F7F8]/55">
                Prix Final
              </span>
              <p className="font-serif text-2xl sm:text-3xl text-[#F4F7F8] font-medium">
                {formatAmount(finalPrice, currency)}
              </p>
            </div>

            {/* Avance */}
            <div className="p-5 rounded-xs bg-[#182024] border border-[#01A8B5]/25 space-y-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#01A8B5]">
                Avance Payée
              </span>
              <p className="font-serif text-2xl sm:text-3xl text-[#01A8B5] font-medium">
                {formatAmount(advancePaid, currency)}
              </p>
            </div>

            {/* Reste à Payer */}
            <div
              className={`p-5 rounded-xs border space-y-1 ${
                isFullyPaid
                  ? 'bg-[#01A8B5]/10 border-[#01A8B5]/40'
                  : 'bg-amber-500/10 border-amber-500/35'
              }`}
            >
              <span
                className={`text-[11px] font-mono uppercase tracking-wider ${
                  isFullyPaid ? 'text-[#01A8B5]' : 'text-amber-300'
                }`}
              >
                Reste à Payer
              </span>
              <p
                className={`font-serif text-2xl sm:text-3xl font-medium ${
                  isFullyPaid ? 'text-[#01A8B5]' : 'text-amber-200'
                }`}
              >
                {formatAmount(remainingAmount, currency)}
              </p>
            </div>
          </div>

          {/* Payment Progress Bar */}
          {finalPrice > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs font-mono text-[#F4F7F8]/60">
                <span>Progression du paiement</span>
                <span className="text-[#01A8B5] font-semibold">{paidPercent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#182024] overflow-hidden border border-[#F4F7F8]/[0.06]">
                <div
                  className="h-full bg-[#01A8B5] transition-all duration-500 rounded-full"
                  style={{ width: `${paidPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. CLIENT CONTRACT DOCUMENTS (PDF & IMAGES) */}
      <div className="bg-[#111619] border border-[#F4F7F8]/10 rounded-xs p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4F7F8]/10 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#01A8B5]">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[11px] font-sans tracking-[0.2em] uppercase font-semibold">
                Private Studio Agreement
              </span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#F4F7F8] font-medium tracking-tight">
              Your Wedding Contract
            </h3>
            <p className="text-xs sm:text-sm font-sans text-[#F4F7F8]/60">
              View or download your official DNA Weddings contract at any time.
            </p>
          </div>

          {contractFiles.length > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#182024] border border-[#01A8B5]/30 text-xs font-sans text-[#01A8B5] self-start sm:self-auto shrink-0">
              <FileText className="w-3.5 h-3.5" />
              <span>
                {contractFiles.length} {contractFiles.length === 1 ? 'Document' : 'Documents'}
              </span>
            </span>
          )}
        </div>

        {contractFiles.length === 0 ? (
          <div className="p-8 sm:p-10 text-center bg-[#182024]/40 border border-[#F4F7F8]/[0.06] rounded-xs space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#01A8B5]/10 border border-[#01A8B5]/20 flex items-center justify-center text-[#01A8B5] mx-auto">
              <FileText className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg text-[#F4F7F8]">Contract Not Uploaded Yet</h4>
            <p className="text-xs sm:text-sm font-sans text-[#F4F7F8]/55 max-w-md mx-auto">
              Your signed wedding contract will appear here as soon as our studio attaches it to your portal.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {contractFiles.map((file, idx) => (
              <div
                key={file._id}
                className="group bg-[#182024] border border-[#F4F7F8]/10 hover:border-[#01A8B5]/45 rounded-xs overflow-hidden flex flex-col justify-between transition-all shadow-sm"
              >
                {/* Visual Thumbnail / PDF Card */}
                <div
                  onClick={() => setPreviewFile(file)}
                  className="relative h-48 bg-[#090C0E] flex items-center justify-center overflow-hidden cursor-pointer border-b border-[#F4F7F8]/[0.06]"
                >
                  {file.fileType === 'image' ? (
                    <img
                      src={file.viewUrl}
                      alt={file.filename}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-[#01A8B5]">
                      <div className="w-14 h-14 rounded-xs bg-[#01A8B5]/10 border border-[#01A8B5]/30 flex items-center justify-center">
                        <FileText className="w-7 h-7" />
                      </div>
                      <span className="text-[11px] font-mono uppercase tracking-widest">
                        PDF Contract
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-xs bg-[#090C0E]/85 border border-[#F4F7F8]/15 text-[10px] font-mono uppercase text-[#F4F7F8] flex items-center gap-1.5">
                    {file.fileType === 'pdf' ? (
                      <FileText className="w-3 h-3 text-[#01A8B5]" />
                    ) : (
                      <ImageIcon className="w-3 h-3 text-[#01A8B5]" />
                    )}
                    <span>{file.fileType === 'pdf' ? 'PDF' : `Page ${idx + 1}`}</span>
                  </div>

                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xs bg-[#090C0E]/90 border border-[#01A8B5]/60 text-xs text-[#F4F7F8] font-medium">
                      <Eye className="w-3.5 h-3.5 text-[#01A8B5]" />
                      <span>Open Preview</span>
                    </span>
                  </div>
                </div>

                {/* Details & Action Buttons */}
                <div className="p-4 space-y-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F4F7F8] truncate" title={file.filename}>
                      {file.filename}
                    </p>
                    <p className="text-[11px] font-mono text-[#F4F7F8]/50 mt-0.5">
                      {formatBytes(file.size)}
                      {file.size ? ' · ' : ''}
                      {new Date(file.uploadedAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#F4F7F8]/[0.08]">
                    <button
                      type="button"
                      onClick={() => setPreviewFile(file)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xs bg-[#01A8B5] hover:bg-[#F4F7F8] text-[#090C0E] font-semibold text-xs transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                    <a
                      href={file.downloadUrl}
                      download={file.filename}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xs bg-[#111619] hover:bg-[#090C0E] border border-[#F4F7F8]/15 text-xs text-[#F4F7F8] transition-colors"
                      title="Download contract"
                    >
                      <Download className="w-3.5 h-3.5 text-[#01A8B5]" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Preview Modal (PDF iframe or Image viewer) */}
      {previewFile && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex flex-col p-3 sm:p-6"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="flex items-center justify-between gap-4 pb-3 border-b border-white/10 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {previewFile.fileType === 'pdf' ? (
                <FileText className="w-4 h-4 text-[#01A8B5] shrink-0" />
              ) : (
                <ImageIcon className="w-4 h-4 text-[#01A8B5] shrink-0" />
              )}
              <span className="text-sm font-medium text-[#F4F7F8] truncate">
                {previewFile.filename}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={previewFile.viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#182024] hover:bg-[#1E2B28] border border-white/15 text-xs text-[#F4F7F8] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#01A8B5]" />
                <span className="hidden sm:inline">Open Fullscreen</span>
              </a>
              <a
                href={previewFile.downloadUrl}
                download={previewFile.filename}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#01A8B5] hover:bg-[#F4F7F8] text-[#090C0E] font-semibold text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="p-1.5 text-[#F4F7F8]/60 hover:text-white hover:bg-white/10 rounded-xs transition-colors cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            className="flex-1 min-h-0 flex items-center justify-center pt-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {previewFile.fileType === 'pdf' ? (
              <iframe
                src={previewFile.viewUrl}
                title={previewFile.filename}
                className="w-full h-full max-w-5xl bg-white rounded-xs border border-white/10"
              />
            ) : (
              <div className="relative w-full h-full flex items-center justify-center">
                {imageFiles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleNavigateImage(-1)}
                    className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-[#111619]/90 border border-white/15 text-white hover:border-[#01A8B5] transition-colors cursor-pointer"
                    aria-label="Previous contract page"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}

                <img
                  src={previewFile.viewUrl}
                  alt={previewFile.filename}
                  className="max-w-full max-h-full object-contain rounded-xs shadow-2xl"
                />

                {imageFiles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleNavigateImage(1)}
                    className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-[#111619]/90 border border-white/15 text-white hover:border-[#01A8B5] transition-colors cursor-pointer"
                    aria-label="Next contract page"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default PortalContractPackView;
