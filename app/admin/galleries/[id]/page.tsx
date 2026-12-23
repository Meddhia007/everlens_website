'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AdminNavbar } from '@/components/admin/AdminNavbar';
import { StatusDot } from '@/components/admin/StatusDot';
import { BulkUploader } from '@/components/admin/BulkUploader';
import { MediaGrid, MediaItemData } from '@/components/admin/MediaGrid';
import {
  ClientPackSelector,
  ClientPackData,
  ClientPaymentData,
  formatMoney,
} from '@/components/admin/ClientPackSelector';
import { ContractManager, ContractFileItem } from '@/components/admin/ContractManager';
import { GalleryStatus, ProductionStage } from '@/models/Gallery';
import { formatEditorialDate } from '@/lib/date';
import {
  ArrowLeft,
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  Trash2,
  Lock,
  Share2,
  AlertCircle,
  Save,
  UploadCloud,
  Camera,
  Film,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Clock,
  Mail,
  Sparkles,
  FileText,
  Package,
  Wallet,
  Pencil,
  X,
  User,
  Images,
  Calendar,
  Eye,
  EyeOff,
  KeyRound,
} from 'lucide-react';

interface GalleryDetail {
  _id: string;
  coupleNames: string;
  weddingDate: string;
  clientEmail: string;
  clientPassword?: string | null;
  passwordUpdatedAt?: string | null;
  status: GalleryStatus;
  photoLimit: number;
  productionStage: ProductionStage;
  stageHistory?: Array<{ stage: ProductionStage; reachedAt: string }>;
  selectedPack?: ClientPackData | null;
  selectedPacks?: ClientPackData[];
  payment?: ClientPaymentData | null;
  contractFiles?: ContractFileItem[];
  expirationDate?: string;
  guestPin?: string;
  guestLinkToken?: string;
  mediaCount: number;
  printCount: number;
  printLocked: boolean;
  createdAt: string;
  updatedAt: string;
}

type ActiveTab = 'info' | 'media';

const PRODUCTION_STAGES: {
  id: ProductionStage;
  label: string;
  clientLabel: string;
  description: string;
  isEmailMilestone: boolean;
}[] = [
  {
    id: 'files_uploaded',
    label: 'Files Uploaded',
    clientLabel: 'Files Uploaded',
    description: 'Raw footage and master files secured in studio storage',
    isEmailMilestone: false,
  },
  {
    id: 'editing_photos',
    label: 'Editing Photos',
    clientLabel: 'Editing your photos',
    description: 'Color grading, exposure calibration & curation',
    isEmailMilestone: false,
  },
  {
    id: 'photos_ready',
    label: 'Photos Ready',
    clientLabel: 'Photos Ready',
    description: 'Full master photo gallery ready to view & share',
    isEmailMilestone: true,
  },
  {
    id: 'editing_film',
    label: 'Editing Film',
    clientLabel: 'Editing your film',
    description: 'Timeline cut, sound design & audio mastering',
    isEmailMilestone: false,
  },
  {
    id: 'film_ready',
    label: 'Film Ready',
    clientLabel: 'Film Ready',
    description: 'Cinematic film finalized and streaming in portal',
    isEmailMilestone: true,
  },
  {
    id: 'album_production',
    label: 'Album Production',
    clientLabel: 'Album in Production',
    description: 'Handcrafted prints typesetting and physical binding',
    isEmailMilestone: false,
  },
  {
    id: 'delivered',
    label: 'Delivered',
    clientLabel: 'Delivered',
    description: 'Complete collection archived and delivered to client',
    isEmailMilestone: true,
  },
];

function hydratePacksFromGallery(g: GalleryDetail): ClientPackData[] {
  if (Array.isArray(g.selectedPacks) && g.selectedPacks.length > 0) {
    return g.selectedPacks;
  }
  return g.selectedPack ? [g.selectedPack] : [];
}

export default function GalleryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const galleryId = params.id as string;

  const [gallery, setGallery] = useState<GalleryDetail | null>(null);
  const [mediaItems, setMediaItems] = useState<MediaItemData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingPack, setIsSavingPack] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // View / Edit Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('info');
  const [editingDetails, setEditingDetails] = useState(false);
  const [editingStage, setEditingStage] = useState(false);
  const [editingPacks, setEditingPacks] = useState(false);
  const [editingContract, setEditingContract] = useState(false);
  const [showUploader, setShowUploader] = useState(false);

  // Form State
  const [coupleNames, setCoupleNames] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [status, setStatus] = useState<GalleryStatus>('draft');
  const [photoLimit, setPhotoLimit] = useState<number>(50);
  const [productionStage, setProductionStage] = useState<ProductionStage>('files_uploaded');
  const [isUpdatingStage, setIsUpdatingStage] = useState(false);
  const [selectedPacks, setSelectedPacks] = useState<ClientPackData[]>([]);
  const [payment, setPayment] = useState<ClientPaymentData | null>(null);
  const [contractFiles, setContractFiles] = useState<ContractFileItem[]>([]);
  const [expirationDate, setExpirationDate] = useState('');
  const [guestPin, setGuestPin] = useState('');
  const [guestLinkToken, setGuestLinkToken] = useState('');

  // Password reset & visibility state
  const [newPassword, setNewPassword] = useState('');
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [showClientPassword, setShowClientPassword] = useState(false);

  // Copy feedback state
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const shareableGuestLink = guestLinkToken
    ? `${origin}/guest/${guestLinkToken}`
    : '';

  // Open directly in edit details mode if navigated via ?edit=1 (e.g., pencil icon in Clients table)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('edit') === '1') {
        setEditingDetails(true);
      }
    }
  }, []);

  // Load Gallery & Media Data
  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const [galleryRes, mediaRes] = await Promise.all([
          fetch(`/api/admin/galleries/${galleryId}`),
          fetch(`/api/admin/galleries/${galleryId}/media`),
        ]);

        const galleryData = await galleryRes.json();
        const mediaData = await mediaRes.json();

        if (!galleryRes.ok) {
          setError(galleryData.error || 'Failed to load client details.');
          setIsLoading(false);
          return;
        }

        const g = galleryData.gallery as GalleryDetail;
        setGallery(g);
        setCoupleNames(g.coupleNames);
        setWeddingDate(g.weddingDate ? g.weddingDate.split('T')[0] : '');
        setClientEmail(g.clientEmail);
        setStatus(g.status);
        setPhotoLimit(g.photoLimit ?? 50);
        setProductionStage(g.productionStage || 'files_uploaded');
        setSelectedPacks(hydratePacksFromGallery(g));
        setPayment(g.payment || null);
        setContractFiles(Array.isArray(g.contractFiles) ? g.contractFiles : []);
        setExpirationDate(g.expirationDate ? g.expirationDate.split('T')[0] : '');
        setGuestPin(g.guestPin || '');
        setGuestLinkToken(g.guestLinkToken || '');

        if (mediaRes.ok && mediaData.media) {
          setMediaItems(mediaData.media);
        }

        setIsLoading(false);
      } catch {
        setError('Network error loading client profile.');
        setIsLoading(false);
      }
    }

    if (galleryId) {
      loadData();
    }
  }, [galleryId]);

  const resetDetailsFormFromGallery = () => {
    if (!gallery) return;
    setCoupleNames(gallery.coupleNames);
    setWeddingDate(gallery.weddingDate ? gallery.weddingDate.split('T')[0] : '');
    setClientEmail(gallery.clientEmail);
    setStatus(gallery.status);
    setPhotoLimit(gallery.photoLimit ?? 50);
    setExpirationDate(gallery.expirationDate ? gallery.expirationDate.split('T')[0] : '');
    setGuestPin(gallery.guestPin || '');
    setGuestLinkToken(gallery.guestLinkToken || '');
    setNewPassword('');
    setShowPasswordReset(false);
  };

  const resetPacksFromGallery = () => {
    if (!gallery) return;
    setSelectedPacks(hydratePacksFromGallery(gallery));
    setPayment(gallery.payment || null);
  };

  // Handlers for generating guest PIN and Token
  const handleGenerateGuestPin = () => {
    const pin = Math.floor(1000 + Math.random() * 9000).toString();
    setGuestPin(pin);
  };

  const handleGenerateGuestToken = () => {
    const slug = (coupleNames || 'wedding')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24);
    const hash = Math.random().toString(36).substring(2, 6);
    setGuestLinkToken(`${slug || 'gallery'}-${hash}`);
  };

  const handleGenerateNewPassword = () => {
    const words = ['Radiance', 'Solace', 'Amour', 'Velvet', 'Elysian', 'Waltz', 'Lumiere', 'Aurora'];
    const randomWord = words[Math.floor(Math.random() * words.length)];
    const randomNum = Math.floor(100 + Math.random() * 900);
    const hash = Math.random().toString(36).substring(2, 6);
    setNewPassword(`DNA-${randomWord}-${randomNum}-${hash}`);
  };

  const handleCopyLink = () => {
    if (!shareableGuestLink) return;
    navigator.clipboard.writeText(shareableGuestLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyPin = () => {
    if (!guestPin) return;
    navigator.clipboard.writeText(guestPin);
    setCopiedPin(true);
    setTimeout(() => setCopiedPin(false), 2000);
  };

  const handleCopyPassword = () => {
    if (!gallery?.clientPassword) return;
    navigator.clipboard.writeText(gallery.clientPassword);
    setCopiedPassword(true);
    setTimeout(() => setCopiedPassword(false), 2000);
  };

  const handleUpdateStage = async (newStage: ProductionStage) => {
    if (isUpdatingStage || newStage === productionStage) return;
    setIsUpdatingStage(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/galleries/${galleryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productionStage: newStage }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to update stage');
        setIsUpdatingStage(false);
        return;
      }
      setProductionStage(newStage);
      setGallery((prev) => (prev ? { ...prev, ...data.gallery } : null));

      const milestoneLabels: Record<string, string> = {
        photos_ready: 'Photos Ready',
        film_ready: 'Film Ready',
        delivered: 'Delivered',
      };

      if (['photos_ready', 'film_ready', 'delivered'].includes(newStage)) {
        setSuccessMsg(`Stage advanced to "${milestoneLabels[newStage]}" — milestone notification email sent to client!`);
      } else {
        setSuccessMsg('Production stage updated.');
      }
      setTimeout(() => setSuccessMsg(null), 4000);
      setIsUpdatingStage(false);
    } catch {
      setError('Network error updating production stage.');
      setIsUpdatingStage(false);
    }
  };

  // Dedicated Save Pack & Payment button handler
  const handleSavePack = async () => {
    setError(null);
    setSuccessMsg(null);
    setIsSavingPack(true);
    try {
      const res = await fetch(`/api/admin/galleries/${galleryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedPacks,
          payment: payment ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save client packs and payment.');
        setIsSavingPack(false);
        return;
      }
      setGallery((prev) => (prev ? { ...prev, ...data.gallery } : null));
      setSelectedPacks(Array.isArray(data.gallery.selectedPacks) ? data.gallery.selectedPacks : []);
      setPayment(data.gallery.payment || null);
      setEditingPacks(false);
      setSuccessMsg('Client pack(s) and payment updated and visible in the client portal.');
      setIsSavingPack(false);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch {
      setError('Network error saving client packs and payment.');
      setIsSavingPack(false);
    }
  };

  // Submit Details Changes
  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setIsSaving(true);

    try {
      const res = await fetch(`/api/admin/galleries/${galleryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coupleNames,
          weddingDate,
          clientEmail,
          status,
          photoLimit,
          productionStage,
          selectedPacks,
          payment: payment ?? null,
          expirationDate: expirationDate || undefined,
          guestPin: guestPin || undefined,
          guestLinkToken: guestLinkToken || undefined,
          newPassword: newPassword.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to save changes.');
        setIsSaving(false);
        return;
      }

      setGallery((prev) => (prev ? { ...prev, ...data.gallery } : null));
      setNewPassword('');
      setShowPasswordReset(false);
      setEditingDetails(false);
      setSuccessMsg('Client information updated successfully.');
      setIsSaving(false);

      setTimeout(() => setSuccessMsg(null), 4000);
    } catch {
      setError('A network error occurred while saving.');
      setIsSaving(false);
    }
  };

  // Delete Gallery
  const handleDeleteGallery = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/galleries/${galleryId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        router.push('/admin/galleries');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to delete client.');
        setIsDeleting(false);
        setShowDeleteModal(false);
      }
    } catch {
      setError('Network error deleting client.');
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  // Media Grid Event Callbacks
  const handleMediaUploaded = (newMediaItem: MediaItemData) => {
    setMediaItems((prev) => [newMediaItem, ...prev]);
    setGallery((prev) =>
      prev ? { ...prev, mediaCount: (prev.mediaCount || 0) + 1 } : null
    );
  };

  const handleMediaUpdated = (updatedItem: MediaItemData) => {
    setMediaItems((prev) =>
      prev.map((item) => (item._id === updatedItem._id ? { ...item, ...updatedItem } : item))
    );
  };

  const handleMediaBulkUpdated = (updatedIds: string[], patch: Partial<MediaItemData>) => {
    const idSet = new Set(updatedIds);
    setMediaItems((prev) =>
      prev.map((item) => (idSet.has(item._id) ? { ...item, ...patch } : item))
    );
  };

  const handleMediaDeleted = (deletedId: string) => {
    setMediaItems((prev) => prev.filter((item) => item._id !== deletedId));
    setGallery((prev) =>
      prev ? { ...prev, mediaCount: Math.max(0, (prev.mediaCount || 1) - 1) } : null
    );
  };

  const handleMediaBulkDeleted = (deletedIds: string[]) => {
    const idSet = new Set(deletedIds);
    setMediaItems((prev) => prev.filter((item) => !idSet.has(item._id)));
    setGallery((prev) =>
      prev ? { ...prev, mediaCount: Math.max(0, (prev.mediaCount || deletedIds.length) - deletedIds.length) } : null
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#090C0E] text-[#F4F7F8] flex flex-col font-sans">
        <AdminNavbar />
        <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="space-y-2 border-b border-white/[0.08] pb-4 animate-pulse">
            <div className="h-4 w-32 bg-[#182024] rounded-xs" />
            <div className="h-8 w-72 bg-[#182024] rounded-xs" />
            <div className="h-3 w-48 bg-[#182024]/70 rounded-xs" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
            <div className="h-56 bg-[#111619] border border-white/[0.08] rounded-xs p-5 space-y-3">
              <div className="h-4 w-40 bg-[#182024] rounded-xs" />
              <div className="h-3 w-full bg-[#182024]/60 rounded-xs" />
              <div className="h-3 w-3/4 bg-[#182024]/60 rounded-xs" />
            </div>
            <div className="h-56 bg-[#111619] border border-white/[0.08] rounded-xs p-5 space-y-3">
              <div className="h-4 w-40 bg-[#182024] rounded-xs" />
              <div className="h-3 w-full bg-[#182024]/60 rounded-xs" />
              <div className="h-3 w-3/4 bg-[#182024]/60 rounded-xs" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!gallery) {
    return (
      <div className="min-h-screen bg-[#090C0E] text-[#F4F7F8] flex flex-col font-sans">
        <AdminNavbar />
        <main className="flex-1 max-w-5xl w-full mx-auto p-8 space-y-4">
          <Link href="/admin/galleries" className="text-xs text-[#94A3AD] hover:text-white flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Clients
          </Link>
          <div className="p-6 bg-[#111619] border border-white/[0.08] rounded-xs text-left">
            <h2 className="font-serif text-lg text-[#F4F7F8]">Client not found</h2>
            <p className="text-xs text-[#94A3AD] mt-1">This client profile may have been removed or does not exist.</p>
          </div>
        </main>
      </div>
    );
  }

  const photoCount = mediaItems.filter((m) => m.type === 'photo').length;
  const videoCount = mediaItems.filter((m) => m.type === 'video').length;
  const albumSelectedCount = gallery.printCount || mediaItems.filter((m) => m.isPrintSelected).length;

  const hasPayment =
    payment &&
    (payment.finalPrice !== undefined || payment.advancePaid !== undefined);
  const paymentCurrency = payment?.currency || 'DT';
  const finalPriceVal = payment?.finalPrice ?? 0;
  const advancePaidVal = payment?.advancePaid ?? 0;
  const remainingAmount = Math.max(0, finalPriceVal - advancePaidVal);
  const isFullyPaid =
    typeof payment?.finalPrice === 'number' &&
    payment.finalPrice > 0 &&
    remainingAmount === 0;

  const currentStageIndex = Math.max(
    0,
    PRODUCTION_STAGES.findIndex((s) => s.id === productionStage)
  );
  const currentStageObj = PRODUCTION_STAGES[currentStageIndex] || PRODUCTION_STAGES[0];
  const currentStageHistory = gallery.stageHistory?.find((h) => h.stage === productionStage);

  const handleToggleHeaderEdit = () => {
    if (editingDetails) {
      resetDetailsFormFromGallery();
      setEditingDetails(false);
    } else {
      setActiveTab('info');
      setEditingDetails(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#090C0E] text-[#F4F7F8] flex flex-col font-sans">
      <AdminNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Top Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/admin/galleries"
            className="inline-flex items-center gap-1.5 text-xs text-[#94A3AD] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Clients</span>
          </Link>

          <a
            href={`/api/admin/galleries/${gallery._id}/portal-access`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-teal hover:text-teal/80 flex items-center gap-1 hover:underline"
          >
            <span>Access Client Gallery</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Client Header & Summary Metrics */}
        <div className="bg-[#111619] border border-white/[0.08] rounded-xs p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div className="space-y-1.5 text-left">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-serif text-[#F4F7F8] font-normal tracking-tight">
                  {gallery.coupleNames}
                </h1>
                <StatusDot status={gallery.status} />
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3AD]">
                <span className="font-mono text-white/90">{gallery.clientEmail}</span>
                <span className="text-white/20">•</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-teal" />
                  <span>{formatEditorialDate(gallery.weddingDate)}</span>
                </span>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleHeaderEdit}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xs text-xs font-medium tracking-wide transition-colors cursor-pointer border ${
                  editingDetails
                    ? 'bg-[#182024] border-teal/50 text-teal hover:bg-[#1E282D]'
                    : 'bg-[#182024] border-white/10 text-white hover:border-teal/50 hover:text-teal'
                }`}
              >
                {editingDetails ? (
                  <>
                    <X className="w-3.5 h-3.5" />
                    <span>Close Edit</span>
                  </>
                ) : (
                  <>
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Client</span>
                  </>
                )}
              </button>

              <a
                href={`/api/admin/galleries/${gallery._id}/portal-access`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xs bg-teal hover:bg-teal/90 text-[#090C0E] font-medium text-xs tracking-wide transition-all shadow-[0_0_20px_rgba(1,168,181,0.2)]"
                title="Open this client's portal directly as admin (no password needed)"
              >
                <span>Open Client Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* 4 Clean Summary Tiles */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-left">
            <div className="p-3.5 rounded-xs bg-[#182024] border border-white/[0.06]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] mb-1 flex items-center gap-1.5">
                <Camera className="w-3 h-3 text-teal" />
                <span>Photos</span>
              </div>
              <div className="text-lg font-serif text-white">
                {photoCount}
                <span className="text-[11px] font-sans text-[#94A3AD] font-normal ml-1.5">items</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xs bg-[#182024] border border-white/[0.06]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] mb-1 flex items-center gap-1.5">
                <Film className="w-3 h-3 text-teal" />
                <span>Videos</span>
              </div>
              <div className="text-lg font-serif text-white">
                {videoCount}
                <span className="text-[11px] font-sans text-[#94A3AD] font-normal ml-1.5">films</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xs bg-[#182024] border border-white/[0.06]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] mb-1 flex items-center gap-1.5">
                <BookOpen className="w-3 h-3 text-teal" />
                <span>Album Selection</span>
              </div>
              <div className="text-lg font-serif text-white">
                {albumSelectedCount}
                <span className="text-[11px] font-sans text-[#94A3AD] font-normal ml-1.5">
                  / {gallery.photoLimit || 50} max
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xs bg-[#182024] border border-white/[0.06]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] mb-1 flex items-center gap-1.5">
                <Wallet className="w-3 h-3 text-teal" />
                <span>Payment</span>
              </div>
              {hasPayment ? (
                <div className="space-y-0.5">
                  <div className="text-base font-serif text-white">
                    {formatMoney(finalPriceVal, paymentCurrency)}
                  </div>
                  <div
                    className={`text-[11px] font-mono ${
                      isFullyPaid ? 'text-teal' : 'text-amber-300'
                    }`}
                  >
                    {isFullyPaid
                      ? 'Soldé'
                      : `Reste: ${formatMoney(remainingAmount, paymentCurrency)}`}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-[#94A3AD] mt-1">Not set</div>
              )}
            </div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="p-3.5 bg-red-950/40 border-l-2 border-red-500 text-red-300 text-xs rounded-r-xs text-left flex items-center justify-between gap-2">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-red-300/70 hover:text-red-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {successMsg && (
          <div className="p-3.5 bg-teal/10 border-l-2 border-teal text-teal text-xs rounded-r-xs text-left flex items-center gap-2">
            <Check className="w-4 h-4 text-teal shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Primary View Tabs */}
        <div className="flex items-center gap-1 border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-colors cursor-pointer -mb-px ${
              activeTab === 'info'
                ? 'border-teal text-white'
                : 'border-transparent text-[#94A3AD] hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5 text-teal" />
            <span>Client Info</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('media')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-colors cursor-pointer -mb-px ${
              activeTab === 'media'
                ? 'border-teal text-white'
                : 'border-transparent text-[#94A3AD] hover:text-white'
            }`}
          >
            <Images className="w-3.5 h-3.5 text-teal" />
            <span>Media &amp; Photos</span>
            <span className="px-1.5 py-0.5 rounded-xs bg-[#182024] border border-white/[0.08] font-mono text-[10px] text-[#94A3AD]">
              {mediaItems.length}
            </span>
          </button>
        </div>

        {/* ============================================================ */}
        {/* TAB 1: CLIENT INFO (CLEAN READ-ONLY BY DEFAULT + ON-DEMAND EDIT) */}
        {/* ============================================================ */}
        {activeTab === 'info' && (
          <div className="space-y-6 text-left">
            {/* CARD 1: CLIENT DETAILS & PORTAL ACCESS */}
            <section className="bg-[#111619] border border-white/[0.08] rounded-xs p-5 sm:p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-teal" />
                  <h2 className="text-xs font-mono uppercase tracking-wider text-teal font-semibold">
                    Client Information &amp; Portal Access
                  </h2>
                </div>

                {!editingDetails ? (
                  <button
                    type="button"
                    onClick={() => setEditingDetails(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#182024] border border-white/10 hover:border-teal/50 text-xs text-[#94A3AD] hover:text-white transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3 h-3 text-teal" />
                    <span>Edit</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      resetDetailsFormFromGallery();
                      setEditingDetails(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#182024] border border-white/10 hover:border-white/25 text-xs text-[#94A3AD] hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    <span>Cancel</span>
                  </button>
                )}
              </div>

              {!editingDetails ? (
                /* VIEW MODE */
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="p-3.5 rounded-xs bg-[#182024]/70 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] block">
                        Couple Names
                      </span>
                      <span className="text-sm font-medium text-white block">
                        {gallery.coupleNames}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xs bg-[#182024]/70 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] block">
                        Wedding Date
                      </span>
                      <span className="text-sm text-white block">
                        {formatEditorialDate(gallery.weddingDate)}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xs bg-[#182024]/70 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] block">
                        Client Email
                      </span>
                      <span className="text-xs font-mono text-white block break-all">
                        {gallery.clientEmail}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xs bg-[#182024]/70 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] block">
                        Portal Status
                      </span>
                      <div className="pt-0.5">
                        <StatusDot status={gallery.status} />
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xs bg-[#182024]/70 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] block">
                        Archive Expiration
                      </span>
                      <span className="text-xs text-white block">
                        {gallery.expirationDate
                          ? formatEditorialDate(gallery.expirationDate)
                          : 'Perpetual access'}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xs bg-[#182024]/70 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] block">
                        Print Selection Limit
                      </span>
                      <span className="text-xs font-mono text-white block">
                        {gallery.photoLimit ?? 50} photos
                      </span>
                    </div>
                  </div>

                  {/* Client Portal Password (Synced even if client changes it) */}
                  <div className="p-3.5 rounded-xs bg-[#182024]/70 border border-teal/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-teal flex items-center gap-1">
                          <KeyRound className="w-3 h-3" />
                          <span>Client Portal Password</span>
                        </span>
                        {gallery.passwordUpdatedAt && (
                          <span className="text-[10px] font-mono text-[#94A3AD]">
                            · Updated{' '}
                            {new Date(gallery.passwordUpdatedAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        )}
                      </div>
                      {gallery.clientPassword ? (
                        <p className="text-sm font-mono text-white tracking-wider break-all">
                          {showClientPassword ? gallery.clientPassword : '••••••••••••'}
                        </p>
                      ) : (
                        <p className="text-xs text-[#94A3AD]">
                          Not recorded yet — set a password in Edit mode or it will appear automatically if the client changes it.
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {gallery.clientPassword ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setShowClientPassword((prev) => !prev)}
                            className="px-3 py-1.5 bg-[#111619] border border-white/10 text-xs text-[#94A3AD] hover:text-white hover:border-teal/40 rounded-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {showClientPassword ? (
                              <EyeOff className="w-3.5 h-3.5 text-teal" />
                            ) : (
                              <Eye className="w-3.5 h-3.5 text-teal" />
                            )}
                            <span>{showClientPassword ? 'Hide' : 'Show'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleCopyPassword}
                            className="px-3 py-1.5 bg-[#111619] border border-white/10 text-xs text-[#94A3AD] hover:text-white hover:border-teal/40 rounded-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedPassword ? (
                              <Check className="w-3.5 h-3.5 text-teal" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedPassword ? 'Copied' : 'Copy'}</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDetails(true);
                            setShowPasswordReset(true);
                          }}
                          className="px-3 py-1.5 bg-[#111619] border border-teal/35 text-xs text-teal hover:bg-teal/10 rounded-xs transition-colors cursor-pointer"
                        >
                          Set Password
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Guest Access Quick Readout */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 pt-1">
                    <div className="lg:col-span-2 p-3.5 rounded-xs bg-[#182024]/70 border border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-teal flex items-center gap-1">
                          <Share2 className="w-3 h-3" />
                          <span>Shareable Guest Direct Link</span>
                        </span>
                        <p className="text-xs font-mono text-white/90 truncate">
                          {shareableGuestLink || 'Not configured'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        disabled={!shareableGuestLink}
                        className="px-3 py-1.5 bg-[#111619] border border-white/10 text-xs text-[#94A3AD] hover:text-white hover:border-teal/40 rounded-xs transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40"
                      >
                        {copiedLink ? (
                          <Check className="w-3.5 h-3.5 text-teal" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                      </button>
                    </div>

                    <div className="p-3.5 rounded-xs bg-[#182024]/70 border border-white/[0.06] flex items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] block">
                          Guest PIN
                        </span>
                        <span className="text-sm font-mono text-white block tracking-widest">
                          {gallery.guestPin || '—'}
                        </span>
                      </div>
                      {gallery.guestPin && (
                        <button
                          type="button"
                          onClick={handleCopyPin}
                          className="px-3 py-1.5 bg-[#111619] border border-white/10 text-xs text-[#94A3AD] hover:text-white hover:border-teal/40 rounded-xs transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          {copiedPin ? (
                            <Check className="w-3.5 h-3.5 text-teal" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedPin ? 'Copied' : 'Copy'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* EDIT MODE */
                <form onSubmit={handleSaveChanges} className="space-y-6">
                  {/* Status Selector */}
                  <div className="space-y-2.5">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3AD] block">
                      Gallery Status
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setStatus('draft')}
                        className={`p-3 rounded-xs border text-left transition-colors cursor-pointer ${
                          status === 'draft'
                            ? 'bg-white/10 border-white/30 font-medium text-white'
                            : 'bg-[#182024] border-white/10 text-[#94A3AD] hover:border-white/20'
                        }`}
                      >
                        <div className="mb-1">
                          <StatusDot status="draft" />
                        </div>
                        <p className="text-[11px] text-[#94A3AD]">
                          Studio staging only. Client login blocked.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatus('active')}
                        className={`p-3 rounded-xs border text-left transition-colors cursor-pointer ${
                          status === 'active'
                            ? 'bg-teal/15 border-teal font-medium text-teal'
                            : 'bg-[#182024] border-white/10 text-[#94A3AD] hover:border-white/20'
                        }`}
                      >
                        <div className="mb-1">
                          <StatusDot status="active" />
                        </div>
                        <p className="text-[11px] text-[#94A3AD]">
                          Live collection. Client &amp; guest access enabled.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatus('archived')}
                        className={`p-3 rounded-xs border text-left transition-colors cursor-pointer ${
                          status === 'archived'
                            ? 'bg-amber-400/15 border-amber-400 font-medium text-amber-300'
                            : 'bg-[#182024] border-white/10 text-[#94A3AD] hover:border-white/20'
                        }`}
                      >
                        <div className="mb-1">
                          <StatusDot status="archived" />
                        </div>
                        <p className="text-[11px] text-[#94A3AD]">
                          Archived. Frozen in read-only mode.
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Core Metadata Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="coupleNames" className="block text-xs font-medium text-[#94A3AD]">
                        Couple Names
                      </label>
                      <input
                        id="coupleNames"
                        type="text"
                        required
                        value={coupleNames}
                        onChange={(e) => setCoupleNames(e.target.value)}
                        className="w-full bg-[#182024] text-white border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal focus:ring-1 focus:ring-teal"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="weddingDate" className="block text-xs font-medium text-[#94A3AD]">
                        Wedding Date
                      </label>
                      <input
                        id="weddingDate"
                        type="date"
                        required
                        value={weddingDate}
                        onChange={(e) => setWeddingDate(e.target.value)}
                        className="w-full bg-[#182024] text-white border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal focus:ring-1 focus:ring-teal"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="clientEmail" className="block text-xs font-medium text-[#94A3AD]">
                        Client Email
                      </label>
                      <input
                        id="clientEmail"
                        type="email"
                        required
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        className="w-full bg-[#182024] text-white border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal focus:ring-1 focus:ring-teal"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="expirationDate" className="block text-xs font-medium text-[#94A3AD]">
                        Archive Expiration Date
                      </label>
                      <input
                        id="expirationDate"
                        type="date"
                        value={expirationDate}
                        onChange={(e) => setExpirationDate(e.target.value)}
                        className="w-full bg-[#182024] text-white border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal focus:ring-1 focus:ring-teal"
                      />
                      <p className="text-[11px] text-[#94A3AD]/70">
                        Leave empty for perpetual access.
                      </p>
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label htmlFor="photoLimit" className="block text-xs font-medium text-[#94A3AD]">
                        Print Selection Limit
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          id="photoLimit"
                          type="number"
                          min={1}
                          max={500}
                          value={photoLimit}
                          onChange={(e) => setPhotoLimit(Math.max(1, parseInt(e.target.value, 10) || 1))}
                          className="w-28 bg-[#182024] text-white font-mono border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal focus:ring-1 focus:ring-teal"
                        />
                        <span className="text-xs text-[#94A3AD]">
                          Maximum photos the couple can select for their printed album.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Guest Access Inputs */}
                  <div className="pt-4 border-t border-white/[0.08] space-y-4">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-teal flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Guest Link &amp; PIN</span>
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#94A3AD]">
                          Guest Link Token
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={guestLinkToken}
                            onChange={(e) => setGuestLinkToken(e.target.value)}
                            placeholder="e.g. camille-antoine-a812"
                            className="w-full bg-[#182024] font-mono text-xs text-white border border-white/10 rounded-xs px-3 py-2 focus:outline-none focus:border-teal"
                          />
                          <button
                            type="button"
                            onClick={handleGenerateGuestToken}
                            className="p-2 bg-[#182024] border border-white/10 text-[#94A3AD] hover:text-white hover:border-white/20 rounded-xs shrink-0 cursor-pointer"
                            title="Regenerate Token"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-teal" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#94A3AD]">
                          Guest PIN (4-Digit Access Code)
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            value={guestPin}
                            onChange={(e) => setGuestPin(e.target.value)}
                            placeholder="e.g. 4829"
                            className="w-full bg-[#182024] font-mono text-xs text-white border border-white/10 rounded-xs px-3 py-2 focus:outline-none focus:border-teal"
                          />
                          <button
                            type="button"
                            onClick={handleGenerateGuestPin}
                            className="p-2 bg-[#182024] border border-white/10 text-[#94A3AD] hover:text-white hover:border-white/20 rounded-xs shrink-0 cursor-pointer"
                            title="Generate Random PIN"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-teal" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Password Reset (Collapsible inside Edit) */}
                  <div className="pt-4 border-t border-white/[0.08] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3AD] flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-teal" />
                        <span>Client Portal Password</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowPasswordReset(!showPasswordReset)}
                        className="text-xs text-teal hover:underline font-medium cursor-pointer"
                      >
                        {showPasswordReset ? 'Hide' : 'Reset Password'}
                      </button>
                    </div>

                    {showPasswordReset && (
                      <div className="p-3.5 bg-[#182024] border border-white/10 rounded-xs space-y-2.5">
                        <p className="text-xs text-[#94A3AD]">
                          Set a new password for <strong className="text-white">{clientEmail}</strong>.
                        </p>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password or click generate"
                            className="w-full bg-[#0C1013] font-mono text-xs text-white border border-white/10 rounded-xs px-3 py-2 focus:outline-none focus:border-teal"
                          />
                          <button
                            type="button"
                            onClick={handleGenerateNewPassword}
                            className="px-3 py-2 bg-[#111619] border border-white/10 text-xs text-[#94A3AD] hover:text-white rounded-xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-teal" />
                            <span>Generate</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Form Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setShowDeleteModal(true)}
                      className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1.5 px-3 py-2 rounded-xs hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Client</span>
                    </button>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          resetDetailsFormFromGallery();
                          setEditingDetails(false);
                        }}
                        className="px-4 py-2 text-xs text-[#94A3AD] hover:text-white transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xs bg-teal hover:bg-[#018F9A] text-[#090C0E] text-xs font-semibold tracking-wide transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </section>

            {/* CARD 2: PRODUCTION STATUS */}
            <section className="bg-[#111619] border border-white/[0.08] rounded-xs p-5 sm:p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-teal" />
                  <h2 className="text-xs font-mono uppercase tracking-wider text-teal font-semibold">
                    Production Status
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingStage((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#182024] border border-white/10 hover:border-teal/50 text-xs text-[#94A3AD] hover:text-white transition-colors cursor-pointer"
                >
                  {editingStage ? (
                    <>
                      <Check className="w-3 h-3 text-teal" />
                      <span>Done</span>
                    </>
                  ) : (
                    <>
                      <Pencil className="w-3 h-3 text-teal" />
                      <span>Update Stage</span>
                    </>
                  )}
                </button>
              </div>

              {!editingStage ? (
                /* VIEW MODE: Compact Current Stage + Progress Bar */
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-teal" />
                        <span className="font-serif text-lg text-white">
                          {currentStageObj.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-xs bg-teal/15 border border-teal/30 font-mono text-[10px] text-teal">
                          Step {currentStageIndex + 1} / {PRODUCTION_STAGES.length}
                        </span>
                      </div>
                      <p className="text-xs text-[#94A3AD]">
                        {currentStageObj.description}
                      </p>
                    </div>

                    {currentStageHistory?.reachedAt && (
                      <span className="text-[11px] font-mono text-[#94A3AD] shrink-0">
                        Updated{' '}
                        {new Date(currentStageHistory.reachedAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                  </div>

                  {/* Clean 7-segment progress indicator */}
                  <div className="grid grid-cols-7 gap-1.5">
                    {PRODUCTION_STAGES.map((s, idx) => {
                      const isCompleted = idx <= currentStageIndex;
                      const isCurrent = idx === currentStageIndex;
                      return (
                        <div key={s.id} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              isCurrent
                                ? 'bg-teal shadow-[0_0_8px_rgba(1,168,181,0.6)]'
                                : isCompleted
                                ? 'bg-teal/55'
                                : 'bg-white/10'
                            }`}
                          />
                          <span
                            className={`hidden sm:block text-[10px] truncate ${
                              isCurrent
                                ? 'text-teal font-medium'
                                : isCompleted
                                ? 'text-[#94A3AD]'
                                : 'text-[#94A3AD]/45'
                            }`}
                          >
                            {s.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* EDIT MODE: Full Interactive Stepper */
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#94A3AD]">
                      Select any stage below or step forward/backward.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isUpdatingStage || currentStageIndex <= 0}
                        onClick={() => {
                          if (currentStageIndex > 0) {
                            handleUpdateStage(PRODUCTION_STAGES[currentStageIndex - 1].id);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xs border border-white/10 hover:border-white/20 bg-[#182024] text-xs text-[#94A3AD] hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Previous</span>
                      </button>

                      <button
                        type="button"
                        disabled={isUpdatingStage || currentStageIndex >= PRODUCTION_STAGES.length - 1}
                        onClick={() => {
                          if (currentStageIndex < PRODUCTION_STAGES.length - 1) {
                            handleUpdateStage(PRODUCTION_STAGES[currentStageIndex + 1].id);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xs bg-teal hover:bg-teal/90 text-[#090C0E] text-xs font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <span>Advance Stage</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>

                      <select
                        value={productionStage}
                        disabled={isUpdatingStage}
                        onChange={(e) => handleUpdateStage(e.target.value as ProductionStage)}
                        className="bg-[#182024] border border-white/10 rounded-xs px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-teal cursor-pointer disabled:opacity-50"
                      >
                        {PRODUCTION_STAGES.map((s, idx) => (
                          <option key={s.id} value={s.id}>
                            {idx + 1}. {s.label} {s.isEmailMilestone ? '✉️' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                    {PRODUCTION_STAGES.map((s, idx) => {
                      const isCurrent = s.id === productionStage;
                      const isPast = idx < currentStageIndex;
                      const historyItem = gallery.stageHistory?.find((h) => h.stage === s.id);

                      return (
                        <div
                          key={s.id}
                          onClick={() => handleUpdateStage(s.id)}
                          className={`p-3 rounded-xs border text-left transition-all cursor-pointer flex flex-col justify-between ${
                            isCurrent
                              ? 'bg-teal/15 border-teal shadow-[0_0_15px_rgba(1,168,181,0.2)]'
                              : isPast
                              ? 'bg-[#182024] border-teal/30 hover:border-teal/50'
                              : 'bg-[#182024]/50 border-white/[0.06] hover:border-white/20 opacity-75'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-1.5">
                              <span className="text-[10px] font-mono text-[#94A3AD]">
                                Step {idx + 1}
                              </span>
                              {isPast ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-teal shrink-0" />
                              ) : isCurrent ? (
                                <span className="w-2 h-2 rounded-full bg-teal animate-pulse shrink-0" />
                              ) : (
                                <span className="w-2 h-2 rounded-full bg-white/20 shrink-0" />
                              )}
                            </div>
                            <div className="font-serif text-sm text-white font-medium flex items-center gap-1">
                              <span>{s.label}</span>
                              {s.isEmailMilestone && (
                                <span title="Sends email to client" className="inline-flex">
                                  <Mail className="w-3 h-3 text-teal shrink-0" />
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[#94A3AD] mt-1 leading-snug line-clamp-2">
                              {s.description}
                            </p>
                          </div>

                          <div className="mt-2.5 pt-2 border-t border-white/[0.06] text-[10px] font-mono text-[#94A3AD]">
                            {historyItem?.reachedAt ? (
                              <span className="text-teal font-medium">
                                {new Date(historyItem.reachedAt).toLocaleDateString('en-GB', {
                                  day: '2-digit',
                                  month: 'short',
                                })}
                              </span>
                            ) : isPast ? (
                              <span className="text-teal/80">Completed</span>
                            ) : isCurrent ? (
                              <span className="text-teal font-semibold uppercase">In Progress</span>
                            ) : (
                              <span className="text-white/30">Upcoming</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="text-[11px] text-[#94A3AD] flex items-center gap-2 pt-2 border-t border-white/[0.06]">
                    <Mail className="w-3.5 h-3.5 text-teal shrink-0" />
                    <span>
                      <strong>Photos Ready</strong>, <strong>Film Ready</strong>, and <strong>Delivered</strong> automatically notify <code className="text-teal">{gallery.clientEmail}</code>.
                    </span>
                  </div>
                </div>
              )}
            </section>

            {/* CARD 3: WEDDING PACK(S) & PAYMENT */}
            <section className="bg-[#111619] border border-white/[0.08] rounded-xs p-5 sm:p-6 shadow-xl space-y-5">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-teal" />
                  <h2 className="text-xs font-mono uppercase tracking-wider text-teal font-semibold">
                    Wedding Pack(s) &amp; Payment
                  </h2>
                </div>

                {!editingPacks ? (
                  <button
                    type="button"
                    onClick={() => setEditingPacks(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#182024] border border-white/10 hover:border-teal/50 text-xs text-[#94A3AD] hover:text-white transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3 h-3 text-teal" />
                    <span>Edit</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetPacksFromGallery();
                        setEditingPacks(false);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xs bg-[#182024] border border-white/10 text-xs text-[#94A3AD] hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      <span>Cancel</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePack}
                      disabled={isSavingPack}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xs bg-teal hover:bg-[#018F9A] text-[#090C0E] text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSavingPack ? 'Saving...' : 'Save Packs & Payment'}</span>
                    </button>
                  </div>
                )}
              </div>

              {!editingPacks ? (
                /* VIEW MODE: Clean Pack Cards + Financial Summary */
                <div className="space-y-5">
                  {selectedPacks.length === 0 ? (
                    <div className="p-5 rounded-xs bg-[#182024]/50 border border-dashed border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs text-[#94A3AD]">
                        No wedding pack assigned to this client yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditingPacks(true)}
                        className="text-xs text-teal hover:underline font-medium cursor-pointer self-start sm:self-auto"
                      >
                        + Assign Pack
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedPacks.map((pack, idx) => (
                        <div
                          key={`${pack.title}-${idx}`}
                          className="p-4 rounded-xs bg-[#182024]/70 border border-white/[0.06] space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="font-serif text-base text-white">{pack.title}</h3>
                              {pack.subtitle && (
                                <p className="text-[11px] text-[#94A3AD] mt-0.5">{pack.subtitle}</p>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {pack.eventLabel && (
                                <span className="px-2 py-0.5 rounded-xs bg-teal/15 border border-teal/30 text-[10px] font-mono text-teal uppercase">
                                  {pack.eventLabel}
                                </span>
                              )}
                              {pack.type === 'custom' && (
                                <span className="px-2 py-0.5 rounded-xs bg-white/[0.06] border border-white/10 text-[10px] font-mono text-[#94A3AD] inline-flex items-center gap-1">
                                  <Sparkles className="w-2.5 h-2.5 text-teal" />
                                  <span>Personalized</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {pack.features && pack.features.length > 0 && (
                            <ul className="space-y-1.5 pt-2 border-t border-white/[0.06]">
                              {pack.features.map((feat, fIdx) => (
                                <li key={fIdx} className="text-xs text-[#D6E0E5] flex items-start gap-2">
                                  <Check className="w-3.5 h-3.5 text-teal shrink-0 mt-0.5" />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {pack.notes && (
                            <p className="text-[11px] text-[#94A3AD] italic pt-2 border-t border-white/[0.06]">
                              {pack.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Financial Summary Bar */}
                  <div className="pt-4 border-t border-white/[0.08]">
                    {hasPayment ? (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-xs bg-[#182024] border border-white/[0.06]">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] block mb-1">
                            Prix Final
                          </span>
                          <span className="text-lg font-serif text-white">
                            {formatMoney(finalPriceVal, paymentCurrency)}
                          </span>
                        </div>

                        <div className="p-3.5 rounded-xs bg-[#182024] border border-white/[0.06]">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD] block mb-1">
                            Avance Payée
                          </span>
                          <span className="text-lg font-serif text-teal">
                            {formatMoney(advancePaidVal, paymentCurrency)}
                          </span>
                        </div>

                        <div
                          className={`p-3.5 rounded-xs border ${
                            isFullyPaid
                              ? 'bg-teal/10 border-teal/30'
                              : 'bg-amber-500/10 border-amber-400/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3AD]">
                              Reste à Payer
                            </span>
                            {isFullyPaid && (
                              <span className="px-1.5 py-0.5 rounded-xs bg-teal/20 text-teal text-[10px] font-mono uppercase font-semibold">
                                Soldé
                              </span>
                            )}
                          </div>
                          <span
                            className={`text-lg font-serif ${
                              isFullyPaid ? 'text-teal' : 'text-amber-300'
                            }`}
                          >
                            {formatMoney(remainingAmount, paymentCurrency)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-xs text-[#94A3AD]">
                        <span>Payment details (Prix Final / Avance) not configured yet.</span>
                        <button
                          type="button"
                          onClick={() => setEditingPacks(true)}
                          className="text-teal hover:underline font-medium cursor-pointer"
                        >
                          Configure Payment
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* EDIT MODE: Full ClientPackSelector */
                <div className="space-y-4">
                  <ClientPackSelector
                    value={selectedPacks}
                    onChange={setSelectedPacks}
                    payment={payment}
                    onPaymentChange={setPayment}
                  />

                  <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => {
                        resetPacksFromGallery();
                        setEditingPacks(false);
                      }}
                      className="px-4 py-2 text-xs text-[#94A3AD] hover:text-white transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePack}
                      disabled={isSavingPack}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xs bg-teal hover:bg-[#018F9A] text-[#090C0E] text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{isSavingPack ? 'Saving...' : 'Save Packs & Payment'}</span>
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* CARD 4: CLIENT CONTRACT (PDF & IMAGES) */}
            <section className="bg-[#111619] border border-white/[0.08] rounded-xs p-5 sm:p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-teal" />
                  <h2 className="text-xs font-mono uppercase tracking-wider text-teal font-semibold">
                    Client Contract (PDF &amp; Images)
                  </h2>
                  <span className="px-1.5 py-0.5 rounded-xs bg-[#182024] border border-white/[0.08] font-mono text-[10px] text-[#94A3AD]">
                    {contractFiles.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingContract((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-[#182024] border border-white/10 hover:border-teal/50 text-xs text-[#94A3AD] hover:text-white transition-colors cursor-pointer"
                >
                  {editingContract ? (
                    <>
                      <Check className="w-3 h-3 text-teal" />
                      <span>Done</span>
                    </>
                  ) : (
                    <>
                      <Pencil className="w-3 h-3 text-teal" />
                      <span>{contractFiles.length === 0 ? 'Add Contract' : 'Edit'}</span>
                    </>
                  )}
                </button>
              </div>

              <ContractManager
                galleryId={galleryId}
                contractFiles={contractFiles}
                readOnly={!editingContract}
                onChange={(nextFiles) => {
                  setContractFiles(nextFiles);
                  setGallery((prev) => (prev ? { ...prev, contractFiles: nextFiles } : null));
                }}
              />
            </section>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: MEDIA & PHOTOS (CLEAN GRID + COLLAPSIBLE UPLOADER)    */}
        {/* ============================================================ */}
        {activeTab === 'media' && (
          <section className="space-y-5 text-left">
            <div className="bg-[#111619] border border-white/[0.08] rounded-xs p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg text-[#F4F7F8] font-normal">
                  Media Collection
                </h2>
                <p className="text-xs text-[#94A3AD] mt-0.5">
                  {photoCount} {photoCount === 1 ? 'photo' : 'photos'} · {videoCount}{' '}
                  {videoCount === 1 ? 'video' : 'videos'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowUploader((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xs text-xs font-medium transition-colors cursor-pointer self-start sm:self-auto ${
                  showUploader
                    ? 'bg-[#182024] border border-teal/50 text-teal hover:bg-[#1E282D]'
                    : 'bg-teal hover:bg-[#018F9A] text-[#090C0E] font-semibold'
                }`}
              >
                {showUploader ? (
                  <>
                    <X className="w-3.5 h-3.5" />
                    <span>Hide Uploader</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Upload Photos &amp; Videos</span>
                  </>
                )}
              </button>
            </div>

            {showUploader && (
              <div className="bg-[#111619] border border-teal/25 rounded-xs p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                  <span className="text-xs font-mono uppercase tracking-wider text-teal font-semibold">
                    Bulk Uploader (Direct to R2)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowUploader(false)}
                    className="text-xs text-[#94A3AD] hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Close</span>
                  </button>
                </div>

                <BulkUploader
                  galleryId={galleryId}
                  existingFilenames={mediaItems.map((m) => m.originalFilename)}
                  onUploadComplete={handleMediaUploaded}
                />
              </div>
            )}

            <MediaGrid
              galleryId={galleryId}
              items={mediaItems}
              onItemUpdated={handleMediaUpdated}
              onItemsUpdated={handleMediaBulkUpdated}
              onItemDeleted={handleMediaDeleted}
              onItemsDeleted={handleMediaBulkDeleted}
            />
          </section>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#111619] border border-white/10 rounded-xs max-w-md w-full p-6 space-y-4 shadow-2xl text-left">
              <div className="flex items-center gap-2 text-red-400">
                <AlertCircle className="w-5 h-5" />
                <h3 className="font-serif text-lg text-[#F4F7F8] font-normal">
                  Delete {gallery.coupleNames}?
                </h3>
              </div>

              <p className="text-xs text-[#94A3AD] leading-relaxed">
                This will permanently delete this client profile, remove all associated media &amp; contract records, and cancel client login access. This action cannot be undone.
              </p>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                  className="px-4 py-2 text-xs text-[#94A3AD] hover:text-white transition-colors cursor-pointer"
                >
                  Keep Client
                </button>
                <button
                  type="button"
                  onClick={handleDeleteGallery}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-medium rounded-xs transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isDeleting ? 'Deleting...' : 'Confirm Deletion'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
