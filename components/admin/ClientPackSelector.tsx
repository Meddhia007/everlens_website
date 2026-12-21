'use client';

import React, { useState, useEffect } from 'react';
import {
  Package,
  Sparkles,
  Plus,
  X,
  Check,
  SlidersHorizontal,
} from 'lucide-react';

export interface ClientPackData {
  type: 'standard' | 'custom';
  packId?: string;
  title: string;
  subtitle?: string;
  price?: string;
  features: string[];
  notes?: string;
}

interface StudioPack {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  price?: string;
  description?: string;
  features: string[];
  options: string[];
}

interface ClientPackSelectorProps {
  value: ClientPackData | null;
  onChange: (pack: ClientPackData | null) => void;
  compact?: boolean;
}

export const ClientPackSelector: React.FC<ClientPackSelectorProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const [studioPacks, setStudioPacks] = useState<StudioPack[]>([]);
  const [isLoadingPacks, setIsLoadingPacks] = useState(true);
  const [newFeatureInput, setNewFeatureInput] = useState('');

  const mode: 'none' | 'standard' | 'custom' = !value
    ? 'none'
    : value.type === 'custom'
    ? 'custom'
    : 'standard';

  useEffect(() => {
    let active = true;
    fetch('/api/public/services')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data.packs)
          ? data.packs
          : Array.isArray(data.services)
          ? data.services
          : [];
        setStudioPacks(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoadingPacks(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedStudioPack =
    mode === 'standard'
      ? studioPacks.find(
          (p) =>
            (value?.packId && p.id === value.packId) ||
            (value?.title && p.title.toLowerCase() === value.title.toLowerCase())
        )
      : undefined;

  const handleModeChange = (nextMode: 'none' | 'standard' | 'custom') => {
    if (nextMode === 'none') {
      onChange(null);
      return;
    }

    if (nextMode === 'standard') {
      const first = studioPacks[0];
      if (first) {
        onChange({
          type: 'standard',
          packId: first.id,
          title: first.title,
          subtitle: first.subtitle || '',
          price: first.price || '',
          features: [...(first.features || [])],
          notes: value?.notes || '',
        });
      } else {
        onChange({
          type: 'standard',
          title: value?.title || 'PACK ESSENTIEL',
          subtitle: value?.subtitle || '',
          price: value?.price || '',
          features: value?.features || [],
          notes: value?.notes || '',
        });
      }
      return;
    }

    // Custom / Personalized Pack
    onChange({
      type: 'custom',
      title: value?.type === 'custom' && value.title ? value.title : 'Pack Personnalisé',
      subtitle: value?.type === 'custom' ? value.subtitle || '' : 'Sur mesure',
      price: value?.price || '',
      features: value?.features?.length ? [...value.features] : [],
      notes: value?.notes || '',
    });
  };

  const handleSelectStudioPack = (packId: string) => {
    const found = studioPacks.find((p) => p.id === packId);
    if (!found) return;
    onChange({
      type: 'standard',
      packId: found.id,
      title: found.title,
      subtitle: found.subtitle || '',
      price: found.price || '',
      features: [...(found.features || [])],
      notes: value?.notes || '',
    });
  };

  const handleAddFeature = () => {
    const trimmed = newFeatureInput.trim();
    if (!trimmed || !value) return;
    if (value.features.includes(trimmed)) {
      setNewFeatureInput('');
      return;
    }
    onChange({
      ...value,
      features: [...value.features, trimmed],
    });
    setNewFeatureInput('');
  };

  const handleRemoveFeature = (index: number) => {
    if (!value) return;
    onChange({
      ...value,
      features: value.features.filter((_, i) => i !== index),
    });
  };

  const handleToggleOptionAddon = (optionText: string) => {
    if (!value) return;
    const exists = value.features.includes(optionText);
    const nextFeatures = exists
      ? value.features.filter((f) => f !== optionText)
      : [...value.features, optionText];
    onChange({
      ...value,
      features: nextFeatures,
    });
  };

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleModeChange('standard')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border text-xs transition-all cursor-pointer ${
            mode === 'standard'
              ? 'bg-teal/15 border-teal text-teal font-medium'
              : 'bg-[#182024] border-white/10 text-[#94A3AD] hover:border-white/20 hover:text-white'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Chosen Wedding Pack</span>
        </button>

        <button
          type="button"
          onClick={() => handleModeChange('custom')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border text-xs transition-all cursor-pointer ${
            mode === 'custom'
              ? 'bg-teal/15 border-teal text-teal font-medium'
              : 'bg-[#182024] border-white/10 text-[#94A3AD] hover:border-white/20 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Personalized Pack</span>
        </button>

        <button
          type="button"
          onClick={() => handleModeChange('none')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border text-xs transition-all cursor-pointer ${
            mode === 'none'
              ? 'bg-white/10 border-white/30 text-white font-medium'
              : 'bg-[#182024] border-white/10 text-[#94A3AD] hover:border-white/20 hover:text-white'
          }`}
        >
          <span>Not Assigned</span>
        </button>
      </div>

      {/* Standard Pack Selection */}
      {mode === 'standard' && value && (
        <div className={`space-y-4 ${compact ? 'p-3.5' : 'p-4'} bg-[#182024]/70 border border-white/10 rounded-xs`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#94A3AD]">
                Select Studio Pack
              </label>
              {isLoadingPacks ? (
                <div className="h-9 bg-[#0C1013] border border-white/10 rounded-xs animate-pulse" />
              ) : (
                <select
                  value={selectedStudioPack?.id || ''}
                  onChange={(e) => handleSelectStudioPack(e.target.value)}
                  className="w-full bg-[#0C1013] text-white border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal focus:ring-1 focus:ring-teal cursor-pointer"
                >
                  {!selectedStudioPack && (
                    <option value="">{value.title || 'Choose a wedding pack...'}</option>
                  )}
                  {studioPacks.map((pack) => (
                    <option key={pack.id} value={pack.id}>
                      {pack.title} {pack.subtitle ? `— ${pack.subtitle}` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#94A3AD]">
                Agreed Price / Tariff (Optional)
              </label>
              <input
                type="text"
                value={value.price || ''}
                onChange={(e) => onChange({ ...value, price: e.target.value })}
                placeholder="e.g. 3 500 DT"
                className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal focus:ring-1 focus:ring-teal"
              />
            </div>
          </div>

          {/* Optional Add-ons from the selected studio pack */}
          {selectedStudioPack && selectedStudioPack.options && selectedStudioPack.options.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#94A3AD]">
                Quick Add-on Options
              </label>
              <div className="flex flex-wrap gap-1.5">
                {selectedStudioPack.options.map((opt) => {
                  const active = value.features.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleToggleOptionAddon(opt)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xs text-[11px] border transition-all cursor-pointer ${
                        active
                          ? 'bg-teal/15 border-teal text-teal font-medium'
                          : 'bg-[#0C1013] border-white/10 text-[#94A3AD] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {active ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Included Deliverables List */}
          <div className="space-y-2">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#94A3AD]">
              Included Services ({value.features.length})
            </label>
            {value.features.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {value.features.map((feat, idx) => (
                  <span
                    key={`${feat}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-[#0C1013] border border-teal/30 text-[11px] text-[#F4F7F8]"
                  >
                    <Check className="w-3 h-3 text-teal shrink-0" />
                    <span>{feat}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(idx)}
                      className="text-[#94A3AD] hover:text-red-400 cursor-pointer ml-0.5"
                      title="Remove item"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newFeatureInput}
                onChange={(e) => setNewFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFeature();
                  }
                }}
                placeholder="Add custom deliverable or option and press Enter..."
                className="flex-1 bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-1.5 text-xs focus:outline-none focus:border-teal"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="px-3 py-1.5 bg-[#0C1013] hover:bg-teal/15 border border-white/10 hover:border-teal/40 text-xs text-teal rounded-xs transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#94A3AD]">
              Pack Notes / Special Agreement (Optional)
            </label>
            <textarea
              rows={2}
              value={value.notes || ''}
              onChange={(e) => onChange({ ...value, notes: e.target.value })}
              placeholder="e.g. Includes Wteya + Mariage coverage, 2 photographers + 1 videographer..."
              className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal resize-none"
            />
          </div>
        </div>
      )}

      {/* Personalized / Custom Pack Editor */}
      {mode === 'custom' && value && (
        <div className={`space-y-4 ${compact ? 'p-3.5' : 'p-4'} bg-[#182024]/70 border border-teal/30 rounded-xs`}>
          <div className="flex items-center gap-2 text-teal text-[11px] font-mono uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Personalized / Custom Wedding Pack</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#94A3AD]">
                Custom Pack Name <span className="text-teal">*</span>
              </label>
              <input
                type="text"
                value={value.title}
                onChange={(e) => onChange({ ...value, title: e.target.value })}
                placeholder="e.g. Pack Personnalisé"
                className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#94A3AD]">
                Coverage / Subtitle
              </label>
              <input
                type="text"
                value={value.subtitle || ''}
                onChange={(e) => onChange({ ...value, subtitle: e.target.value })}
                placeholder="e.g. Henna, Wteya & Mariage"
                className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#94A3AD]">
                Agreed Price (Optional)
              </label>
              <input
                type="text"
                value={value.price || ''}
                onChange={(e) => onChange({ ...value, price: e.target.value })}
                placeholder="e.g. 4 200 DT"
                className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal"
              />
            </div>
          </div>

          {/* Included Deliverables */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#94A3AD]">
              Included Deliverables &amp; Services
            </label>
            {value.features.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {value.features.map((feat, idx) => (
                  <span
                    key={`${feat}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-[#0C1013] border border-teal/30 text-[11px] text-[#F4F7F8]"
                  >
                    <Check className="w-3 h-3 text-teal shrink-0" />
                    <span>{feat}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(idx)}
                      className="text-[#94A3AD] hover:text-red-400 cursor-pointer ml-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newFeatureInput}
                onChange={(e) => setNewFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFeature();
                  }
                }}
                placeholder="e.g. Photos illimitées, Film 4K, Photobook 30x30, Drone..."
                className="flex-1 bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-1.5 text-xs focus:outline-none focus:border-teal"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="px-3 py-1.5 bg-[#0C1013] hover:bg-teal/15 border border-white/10 hover:border-teal/40 text-xs text-teal rounded-xs transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#94A3AD]">
              Custom Pack Details / Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={value.notes || ''}
              onChange={(e) => onChange({ ...value, notes: e.target.value })}
              placeholder="Any specific details agreed with the couple..."
              className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal resize-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientPackSelector;
