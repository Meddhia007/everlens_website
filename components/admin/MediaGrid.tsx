'use client';

import React, { useState, useMemo, useRef } from 'react';
import { MediaCategory, MediaType } from '@/models/MediaItem';
import { formatCategoryLabel } from '@/lib/categories';
import {
  Image as ImageIcon,
  Film,
  Trash2,
  Download,
  Check,
  AlertCircle,
  Filter,
  Search,
  ArrowUpDown,
  CheckSquare,
  Square,
  X,
  Calendar,
  Loader2,
  FolderInput,
} from 'lucide-react';

export interface MediaItemData {
  _id: string;
  galleryId: string;
  originalFilename: string;
  r2Key: string;
  type: MediaType;
  category: MediaCategory;
  isPublicPortfolio: boolean;
  isPrintSelected?: boolean;
  printNote?: string;
  url?: string | null;
  thumbnailUrl?: string | null;
  downloadUrl?: string | null;
  createdAt?: string;
}

type SortOption =
  | 'date_desc'
  | 'date_asc'
  | 'name_asc'
  | 'name_desc'
  | 'type_photo'
  | 'type_video';

interface MediaGridProps {
  galleryId?: string;
  items: MediaItemData[];
  onItemUpdated?: (updatedItem: MediaItemData) => void;
  onItemsUpdated?: (updatedIds: string[], patch: Partial<MediaItemData>) => void;
  onItemDeleted?: (deletedId: string) => void;
  onItemsDeleted?: (deletedIds: string[]) => void;
}

function getDateKey(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
}

function formatShortDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const MediaGrid: React.FC<MediaGridProps> = ({
  galleryId,
  items,
  onItemUpdated,
  onItemsUpdated,
  onItemDeleted,
  onItemsDeleted,
}) => {
  // Filter & Sort State
  const [searchName, setSearchName] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'photo' | 'video'>('all');
  const [filterDate, setFilterDate] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterPortfolioOnly, setFilterPortfolioOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');

  // Multi-select & Bulk Actions State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const lastClickedIndexRef = useRef<number | null>(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isBulkUpdatingCategory, setIsBulkUpdatingCategory] = useState(false);
  const [bulkTargetCategory, setBulkTargetCategory] = useState<string>('mariage');
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [bulkSuccess, setBulkSuccess] = useState<string | null>(null);

  // Per-item action state
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<{ id: string; msg: string } | null>(null);

  // Compute celebration category choices
  const categoryOptions = useMemo(() => {
    const list: Array<{ slug: string; label: string }> = [
      { slug: 'mariage', label: 'Mariage' },
      { slug: 'wteya', label: 'Wteya' },
      { slug: 'henna-arousa', label: 'Henna Arousa' },
      { slug: 'henna-arous', label: 'Henna Arous' },
      { slug: 'hammem', label: 'Hammem' },
      { slug: 'thour', label: 'Thour' },
      { slug: 'teaser', label: 'Teaser' },
      { slug: 'reels', label: 'Reels' },
      { slug: 'films', label: 'Films' },
      { slug: 'ceremony', label: 'Ceremony' },
      { slug: 'getting-ready', label: 'Getting Ready' },
    ];

    items.forEach((item) => {
      const catSlug = (item.category || '').toLowerCase().trim();
      if (catSlug && !list.some((c) => c.slug === catSlug)) {
        list.push({ slug: catSlug, label: formatCategoryLabel(catSlug) });
      }
    });

    return list;
  }, [items]);

  // Compute available upload dates from items
  const dateOptions = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((item) => {
      const key = getDateKey(item.createdAt);
      if (key) {
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([key, count]) => ({
        key,
        label: `${formatShortDate(key)} (${count})`,
      }));
  }, [items]);

  // Filtered & sorted items
  const filteredItems = useMemo(() => {
    const q = searchName.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (filterType !== 'all' && item.type !== filterType) return false;
      if (filterPortfolioOnly && !item.isPublicPortfolio) return false;
      if (filterCategory !== 'all') {
        let cat = (item.category || '').toLowerCase().trim();
        if (!cat || cat === 'photography') cat = 'mariage';
        if (cat !== filterCategory) return false;
      }
      if (filterDate !== 'all' && getDateKey(item.createdAt) !== filterDate) {
        return false;
      }
      if (q && !(item.originalFilename || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name_asc') {
        return (a.originalFilename || '').localeCompare(b.originalFilename || '', undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      }
      if (sortBy === 'name_desc') {
        return (b.originalFilename || '').localeCompare(a.originalFilename || '', undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      }
      if (sortBy === 'date_asc') {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return ta - tb;
      }
      if (sortBy === 'type_photo') {
        if (a.type !== b.type) return a.type === 'photo' ? -1 : 1;
        return (a.originalFilename || '').localeCompare(b.originalFilename || '', undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      }
      if (sortBy === 'type_video') {
        if (a.type !== b.type) return a.type === 'video' ? -1 : 1;
        return (a.originalFilename || '').localeCompare(b.originalFilename || '', undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      }
      // Default: date_desc (newest first)
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return tb - ta;
    });
  }, [items, searchName, filterType, filterDate, filterCategory, filterPortfolioOnly, sortBy]);

  const hasActiveFilters =
    searchName.trim() !== '' ||
    filterType !== 'all' ||
    filterDate !== 'all' ||
    filterCategory !== 'all' ||
    filterPortfolioOnly;

  const handleResetFilters = () => {
    setSearchName('');
    setFilterType('all');
    setFilterDate('all');
    setFilterCategory('all');
    setFilterPortfolioOnly(false);
    setSortBy('date_desc');
  };

  // Selection helpers
  const filteredIds = useMemo(() => filteredItems.map((i) => i._id), [filteredItems]);
  const allFilteredSelected =
    filteredItems.length > 0 && filteredIds.every((id) => selectedIds.has(id));
  const selectedCount = selectedIds.size;

  const handleToggleSelectAll = () => {
    if (allFilteredSelected) {
      // Deselect all visible filtered items
      setSelectedIds((prev) => {
        const next = new Set(prev);
        filteredIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      // Select all visible filtered items
      setSelectedIds((prev) => {
        const next = new Set(prev);
        filteredIds.forEach((id) => next.add(id));
        return next;
      });
    }
  };

  const handleToggleItemSelect = (
    itemId: string,
    index: number,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    setBulkError(null);

    if (e.shiftKey && lastClickedIndexRef.current !== null) {
      const start = Math.min(lastClickedIndexRef.current, index);
      const end = Math.max(lastClickedIndexRef.current, index);
      const rangeIds = filteredItems.slice(start, end + 1).map((i) => i._id);
      const shouldSelect = !selectedIds.has(itemId);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        rangeIds.forEach((id) => {
          if (shouldSelect) next.add(id);
          else next.delete(id);
        });
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(itemId)) next.delete(itemId);
        else next.add(itemId);
        return next;
      });
    }

    lastClickedIndexRef.current = index;
  };

  // Bulk delete selected items
  const handleBulkDelete = async () => {
    const idsToDelete = Array.from(selectedIds);
    if (idsToDelete.length === 0 || isBulkDeleting) return;

    const confirmed = window.confirm(
      `Delete ${idsToDelete.length} selected ${idsToDelete.length === 1 ? 'item' : 'items'} permanently? This removes the files from Cloudflare R2 and cannot be undone.`
    );
    if (!confirmed) return;

    const targetGalleryId = galleryId || items[0]?.galleryId;
    if (!targetGalleryId) return;

    setIsBulkDeleting(true);
    setBulkError(null);

    try {
      const res = await fetch(`/api/admin/galleries/${targetGalleryId}/media`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mediaIds: idsToDelete }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete selected items.');
      }

      const deletedIds: string[] = Array.isArray(data.deletedIds)
        ? data.deletedIds
        : idsToDelete;

      setSelectedIds((prev) => {
        const next = new Set(prev);
        deletedIds.forEach((id) => next.delete(id));
        return next;
      });

      if (onItemsDeleted) {
        onItemsDeleted(deletedIds);
      } else if (onItemDeleted) {
        deletedIds.forEach((id) => onItemDeleted(id));
      }
    } catch (err: any) {
      setBulkError(err?.message || 'Bulk delete failed.');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  // Bulk move selected items to another celebration category (e.g. Wteya -> Mariage)
  const handleBulkCategoryChange = async () => {
    const idsToUpdate = Array.from(selectedIds);
    if (idsToUpdate.length === 0 || isBulkUpdatingCategory || isBulkDeleting || !bulkTargetCategory) {
      return;
    }

    const targetGalleryId = galleryId || items[0]?.galleryId;
    if (!targetGalleryId) return;

    setIsBulkUpdatingCategory(true);
    setBulkError(null);
    setBulkSuccess(null);

    try {
      const res = await fetch(`/api/admin/galleries/${targetGalleryId}/media`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaIds: idsToUpdate,
          category: bulkTargetCategory,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to move selected items.');
      }

      const updatedIds: string[] = Array.isArray(data.updatedIds)
        ? data.updatedIds
        : idsToUpdate;

      if (onItemsUpdated) {
        onItemsUpdated(updatedIds, { category: bulkTargetCategory });
      } else if (onItemUpdated) {
        const idSet = new Set(updatedIds);
        items.forEach((it) => {
          if (idSet.has(it._id)) {
            onItemUpdated({ ...it, category: bulkTargetCategory });
          }
        });
      }

      setSelectedIds(new Set());
      const label = formatCategoryLabel(bulkTargetCategory);
      setBulkSuccess(
        `Moved ${updatedIds.length} ${updatedIds.length === 1 ? 'item' : 'items'} to ${label}.`
      );
      setTimeout(() => setBulkSuccess(null), 4000);
    } catch (err: any) {
      setBulkError(err?.message || 'Failed to update celebration category.');
    } finally {
      setIsBulkUpdatingCategory(false);
    }
  };

  // Handle Public Portfolio Toggle
  const handlePortfolioToggle = async (itemId: string, checked: boolean) => {
    setSavingId(itemId);
    setErrorId(null);

    try {
      const res = await fetch(`/api/admin/media/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublicPortfolio: checked }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update portfolio flag');
      }

      if (onItemUpdated) {
        onItemUpdated(data.mediaItem);
      }
    } catch (err: any) {
      setErrorId({ id: itemId, msg: err?.message || 'Update failed' });
    } finally {
      setSavingId(null);
    }
  };

  // Handle Category Change
  const handleCategoryChange = async (itemId: string, newCategory: string) => {
    setSavingId(itemId);
    setErrorId(null);

    try {
      const res = await fetch(`/api/admin/media/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: newCategory }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update category');
      }

      if (onItemUpdated) {
        onItemUpdated(data.mediaItem);
      }
    } catch (err: any) {
      setErrorId({ id: itemId, msg: err?.message || 'Update failed' });
    } finally {
      setSavingId(null);
    }
  };

  // Handle Single Delete
  const handleDelete = async (itemId: string, filename: string) => {
    if (!window.confirm(`Delete ${filename}? This removes the file from Cloudflare R2.`)) {
      return;
    }

    setDeletingId(itemId);
    setErrorId(null);

    try {
      const res = await fetch(`/api/admin/media/${itemId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete media item');
      }

      setSelectedIds((prev) => {
        if (!prev.has(itemId)) return prev;
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });

      if (onItemDeleted) {
        onItemDeleted(itemId);
      }
    } catch (err: any) {
      setErrorId({ id: itemId, msg: err?.message || 'Delete failed' });
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4 text-left">
      {/* Row 1: Search, Filters & Sort Controls */}
      <div className="bg-[#111619] border border-white/[0.08] rounded-xs p-3.5 space-y-3 text-xs font-sans">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search by Filename */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-[#94A3AD] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              placeholder="Filter by filename (e.g. DSC0123)..."
              className="w-full bg-[#182024] text-white placeholder:text-[#94A3AD]/50 border border-white/10 rounded-xs pl-8 pr-7 py-1.5 text-xs focus:outline-none focus:border-teal transition-colors"
            />
            {searchName && (
              <button
                type="button"
                onClick={() => setSearchName('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3AD] hover:text-white cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[#94A3AD] hidden sm:inline-flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-teal" />
            </span>

            {/* Type Filter */}
            <div className="inline-flex items-center bg-[#182024] border border-white/10 focus-within:border-teal rounded-xs px-2.5 py-1.5 transition-colors">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                aria-label="Filter by type"
                className="bg-transparent border-0 text-xs text-white focus:outline-none cursor-pointer pr-1"
              >
                <option value="all" className="bg-[#111619] text-white">All Types</option>
                <option value="photo" className="bg-[#111619] text-white">Photos only</option>
                <option value="video" className="bg-[#111619] text-white">Videos only</option>
              </select>
            </div>

            {/* Date Filter */}
            <div className="inline-flex items-center gap-1.5 bg-[#182024] border border-white/10 focus-within:border-teal rounded-xs pl-2.5 pr-2 py-1.5 transition-colors">
              <Calendar className="w-3.5 h-3.5 text-teal shrink-0 pointer-events-none" />
              <select
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                aria-label="Filter by upload date"
                className="bg-transparent border-0 text-xs text-white focus:outline-none cursor-pointer pr-1"
              >
                <option value="all" className="bg-[#111619] text-white">All Dates</option>
                {dateOptions.map((d) => (
                  <option key={d.key} value={d.key} className="bg-[#111619] text-white">
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Category / Celebration Filter */}
            <div className="inline-flex items-center bg-[#182024] border border-white/10 focus-within:border-teal rounded-xs px-2.5 py-1.5 transition-colors">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Filter by celebration"
                className="bg-transparent border-0 text-xs text-teal font-medium focus:outline-none cursor-pointer pr-1"
              >
                <option value="all" className="bg-[#111619] text-white">All Celebrations</option>
                {categoryOptions.map((c) => (
                  <option key={c.slug} value={c.slug} className="bg-[#111619] text-white">
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort By (Name / Date / Type) */}
            <div className="inline-flex items-center gap-1.5 bg-[#182024] border border-white/10 focus-within:border-teal rounded-xs pl-2.5 pr-2 py-1.5 transition-colors">
              <ArrowUpDown className="w-3.5 h-3.5 text-teal shrink-0 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort media"
                className="bg-transparent border-0 text-xs text-white focus:outline-none cursor-pointer pr-1"
              >
                <option value="date_desc" className="bg-[#111619] text-white">Date: Newest First</option>
                <option value="date_asc" className="bg-[#111619] text-white">Date: Oldest First</option>
                <option value="name_asc" className="bg-[#111619] text-white">Name: A → Z</option>
                <option value="name_desc" className="bg-[#111619] text-white">Name: Z → A</option>
                <option value="type_photo" className="bg-[#111619] text-white">Type: Photos First</option>
                <option value="type_video" className="bg-[#111619] text-white">Type: Videos First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Row 2: Portfolio Filter, Multi-Select Controls & Bulk Delete */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-white/[0.06]">
          <div className="flex flex-wrap items-center gap-3">
            {/* Select All / Deselect All Button */}
            {filteredItems.length > 0 && (
              <button
                type="button"
                onClick={handleToggleSelectAll}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs border text-xs font-medium transition-colors cursor-pointer select-none ${
                  allFilteredSelected
                    ? 'bg-teal/15 border-teal text-teal'
                    : 'bg-[#182024] border-white/10 text-[#F4F7F8] hover:border-teal/40 hover:text-teal'
                }`}
              >
                {allFilteredSelected ? (
                  <CheckSquare className="w-3.5 h-3.5" />
                ) : (
                  <Square className="w-3.5 h-3.5" />
                )}
                <span>
                  {allFilteredSelected
                    ? `Deselect All (${filteredItems.length})`
                    : `Select All (${filteredItems.length})`}
                </span>
              </button>
            )}

            {/* Portfolio Only Checkbox */}
            <label className="flex items-center gap-1.5 cursor-pointer select-none text-[#F4F7F8] hover:text-teal transition-colors">
              <input
                type="checkbox"
                checked={filterPortfolioOnly}
                onChange={(e) => setFilterPortfolioOnly(e.target.checked)}
                className="accent-teal rounded-2xs cursor-pointer w-3.5 h-3.5"
              />
              <span>Public Portfolio only</span>
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] text-teal hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-[#94A3AD]">
              Showing {filteredItems.length} of {items.length} items
            </span>
          </div>
        </div>
      </div>

      {/* Bulk Selection Action Bar */}
      {selectedCount > 0 && (
        <div className="p-3 sm:px-4 bg-[#141E22] border border-teal/40 rounded-xs flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="px-2 py-0.5 rounded-full bg-teal text-[#090C0E] font-mono font-bold text-[11px]">
              {selectedCount}
            </span>
            <span className="text-white font-medium">
              {selectedCount === 1 ? '1 item selected' : `${selectedCount} items selected`}
            </span>
            <span className="text-[11px] text-[#94A3AD] hidden lg:inline">
              (Tip: hold Shift + Click to select a range)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Bulk Move Celebration Category */}
            <div className="inline-flex items-center gap-1.5 bg-[#0C1013] border border-teal/35 rounded-xs pl-2.5 pr-1 py-1">
              <FolderInput className="w-3.5 h-3.5 text-teal shrink-0 pointer-events-none" />
              <select
                value={bulkTargetCategory}
                onChange={(e) => setBulkTargetCategory(e.target.value)}
                disabled={isBulkUpdatingCategory || isBulkDeleting}
                aria-label="Target celebration for selected items"
                className="bg-transparent border-0 text-xs text-white focus:outline-none cursor-pointer pr-1 disabled:opacity-50"
              >
                {categoryOptions.map((c) => (
                  <option key={c.slug} value={c.slug} className="bg-[#111619] text-white">
                    {c.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleBulkCategoryChange}
                disabled={isBulkUpdatingCategory || isBulkDeleting}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs bg-teal hover:bg-[#018F9A] text-[#090C0E] font-semibold text-[11px] transition-colors cursor-pointer disabled:opacity-50"
              >
                {isBulkUpdatingCategory ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Moving...</span>
                  </>
                ) : (
                  <span>Move ({selectedCount})</span>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              disabled={isBulkDeleting || isBulkUpdatingCategory}
              className="px-3 py-1.5 rounded-xs bg-[#182024] hover:bg-white/10 border border-white/10 text-xs text-[#94A3AD] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={handleBulkDelete}
              disabled={isBulkDeleting || isBulkUpdatingCategory}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xs bg-red-600 hover:bg-red-500 text-white font-medium text-xs transition-colors shadow-sm cursor-pointer disabled:opacity-50"
            >
              {isBulkDeleting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Deleting {selectedCount}...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete ({selectedCount})</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Bulk Action Feedback Banners */}
      {bulkSuccess && (
        <div className="p-3 bg-teal/10 border border-teal/35 text-teal text-xs rounded-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{bulkSuccess}</span>
        </div>
      )}
      {bulkError && (
        <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{bulkError}</span>
        </div>
      )}

      {/* Grid of items */}
      {filteredItems.length === 0 ? (
        <div className="bg-[#111619] border border-white/[0.08] rounded-xs p-12 text-center text-xs font-sans text-[#94A3AD] space-y-2 shadow-xl">
          <p className="font-serif text-sm text-[#F4F7F8]">
            {items.length === 0
              ? 'No photographs or films cataloged in this collection yet.'
              : 'No items match your current filter criteria.'}
          </p>
          {items.length === 0 ? (
            <p className="text-[11px] text-[#94A3AD]/70">
              Upload files above to begin curating the client archive.
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-1 px-3 py-1.5 rounded-xs bg-[#182024] border border-teal/30 text-teal text-xs hover:bg-teal/15 transition-colors cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.map((item, idx) => {
            const isSelected = selectedIds.has(item._id);
            return (
              <div
                key={item._id}
                className={`bg-[#111619] border rounded-xs overflow-hidden flex flex-col justify-between group transition-all shadow-lg ${
                  isSelected
                    ? 'border-teal ring-1 ring-teal/60 shadow-[0_0_16px_rgba(1,168,181,0.2)]'
                    : 'border-white/[0.08] hover:border-teal/30'
                }`}
              >
                {/* Media Thumbnail / Preview */}
                <div
                  onClick={(e) => handleToggleItemSelect(item._id, idx, e)}
                  className="relative aspect-4/3 bg-[#090C0E] overflow-hidden flex items-center justify-center border-b border-white/[0.08] cursor-pointer select-none"
                  title="Click to select (Shift + Click for range)"
                >
                  {item.type === 'video' ? (
                    item.thumbnailUrl ? (
                      <div className="relative w-full h-full">
                        <img
                          src={item.thumbnailUrl}
                          alt={item.originalFilename}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <Film className="w-6 h-6 text-teal" />
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-teal space-y-1">
                        <Film className="w-8 h-8" />
                        <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-teal">
                          Film Master
                        </span>
                      </div>
                    )
                  ) : item.url ? (
                    <img
                      src={item.url}
                      alt={item.originalFilename}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-white/30 space-y-1">
                      <ImageIcon className="w-6 h-6" />
                      <span className="text-[10px] font-mono">Archived in R2</span>
                    </div>
                  )}

                  {/* Selected tint overlay */}
                  {isSelected && (
                    <div className="absolute inset-0 bg-teal/15 pointer-events-none" />
                  )}

                  {/* Multi-Select Checkbox Button (Top Right) */}
                  <button
                    type="button"
                    onClick={(e) => handleToggleItemSelect(item._id, idx, e)}
                    aria-label={isSelected ? 'Deselect item' : 'Select item'}
                    className={`absolute top-2 right-2 z-10 w-6 h-6 rounded-xs border flex items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-teal border-teal text-[#090C0E] shadow-md'
                        : 'bg-black/65 border-white/30 text-transparent hover:border-teal'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </button>

                  {/* Type & Celebration Badges (Top Left) */}
                  <div className="absolute top-2 left-2 flex items-center gap-1.5 flex-wrap max-w-[75%]">
                    <span className="bg-black/75 text-white text-[9px] font-mono px-1.5 py-0.5 rounded-2xs uppercase tracking-wider border border-white/10">
                      {item.type}
                    </span>
                    <span className="bg-teal text-[#090C0E] text-[9px] font-mono px-1.5 py-0.5 rounded-2xs uppercase tracking-wider font-bold">
                      {formatCategoryLabel(item.category)}
                    </span>
                  </div>

                  {/* Print Selected Badge (Bottom Left if client marked it) */}
                  {item.isPrintSelected && (
                    <div className="absolute bottom-2 left-2">
                      <span className="bg-amber-400 text-[#090C0E] text-[9px] font-mono px-1.5 py-0.5 rounded-2xs font-bold shadow-xs">
                        Print Selected
                      </span>
                    </div>
                  )}
                </div>

                {/* Item Details & Controls */}
                <div className="p-3 space-y-2.5 text-xs font-sans">
                  {/* Filename & Upload Date Row */}
                  <div className="space-y-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className="font-mono text-[11px] text-[#F4F7F8] font-medium truncate flex-1"
                        title={item.originalFilename}
                      >
                        {item.originalFilename}
                      </span>
                      {(item.downloadUrl || item.url) && (
                        <a
                          href={item.downloadUrl || item.url || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white/40 hover:text-white shrink-0 transition-colors"
                          title="Download full quality master file"
                        >
                          <Download className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    {item.createdAt && (
                      <div className="text-[10px] font-mono text-[#94A3AD]/70">
                        {formatShortDate(item.createdAt)}
                      </div>
                    )}
                  </div>

                  {/* Celebration Category Selector Row */}
                  <div className="pt-1.5 flex items-center justify-between gap-2 border-t border-white/[0.06] text-[11px]">
                    <span className="text-[#94A3AD]">Celebration:</span>
                    <select
                      value={(item.category || (item.type === 'video' ? 'films' : 'mariage')).toLowerCase().trim()}
                      disabled={savingId === item._id}
                      onChange={(e) => handleCategoryChange(item._id, e.target.value)}
                      className="bg-[#182024] border border-white/10 rounded-xs px-2 py-0.5 text-[11px] text-teal font-medium hover:border-teal/50 focus:outline-none focus:border-teal cursor-pointer"
                    >
                      {categoryOptions.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Feature on Public Portfolio Checkbox & Single Delete */}
                  <div className="pt-1.5 flex items-center justify-between border-t border-white/[0.06]">
                    <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-[#94A3AD] hover:text-white transition-colors select-none">
                      <input
                        type="checkbox"
                        checked={item.isPublicPortfolio}
                        disabled={savingId === item._id}
                        onChange={(e) => handlePortfolioToggle(item._id, e.target.checked)}
                        className="accent-teal rounded-2xs cursor-pointer w-3.5 h-3.5"
                      />
                      <span>Public Portfolio</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => handleDelete(item._id, item.originalFilename)}
                      disabled={deletingId === item._id || isBulkDeleting}
                      className="p-1 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-xs transition-colors cursor-pointer"
                      title="Delete media from gallery and R2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Error Banner if item action failed */}
                  {errorId?.id === item._id && (
                    <p className="text-[10px] text-red-400 font-sans leading-tight">
                      {errorId.msg}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MediaGrid;
