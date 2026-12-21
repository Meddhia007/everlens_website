'use client';

import React, { useState, useEffect } from 'react';
import {
  Package,
  Sparkles,
  Plus,
  X,
  Check,
  SlidersHorizontal,
  Copy,
  Trash2,
  ChevronDown,
  ChevronUp,
  Calendar,
} from 'lucide-react';

export interface ClientPackData {
  type: 'standard' | 'custom';
  packId?: string;
  eventLabel?: string;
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

const EVENT_PRESETS = [
  'Mariage',
  'Wteya',
  'Henna',
  'Hammem',
  'Fiançailles',
  'Soirée',
  'Shooting',
];

interface ClientPackSelectorProps {
  value: ClientPackData[];
  onChange: (packs: ClientPackData[]) => void;
  compact?: boolean;
}

export const ClientPackSelector: React.FC<ClientPackSelectorProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const [studioPacks, setStudioPacks] = useState<StudioPack[]>([]);
  const [isLoadingPacks, setIsLoadingPacks] = useState(true);
  const [featureInputs, setFeatureInputs] = useState<Record<number, string>>({});
  const [collapsedMap, setCollapsedMap] = useState<Record<number, boolean>>({});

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

  const packs = Array.isArray(value) ? value : [];

  const handleAddStandardPack = () => {
    const first = studioPacks[0];
    const nextPack: ClientPackData = first
      ? {
          type: 'standard',
          packId: first.id,
          eventLabel: '',
          title: first.title,
          subtitle: first.subtitle || '',
          price: first.price || '',
          features: [...(first.features || [])],
          notes: '',
        }
      : {
          type: 'standard',
          eventLabel: '',
          title: 'PACK BASIC',
          subtitle: '',
          price: '',
          features: [],
          notes: '',
        };
    const nextIndex = packs.length;
    onChange([...packs, nextPack]);
    setCollapsedMap((prev) => ({ ...prev, [nextIndex]: false }));
  };

  const handleAddCustomPack = () => {
    const nextPack: ClientPackData = {
      type: 'custom',
      eventLabel: '',
      title: 'Pack Personnalisé',
      subtitle: 'Sur mesure',
      price: '',
      features: [],
      notes: '',
    };
    const nextIndex = packs.length;
    onChange([...packs, nextPack]);
    setCollapsedMap((prev) => ({ ...prev, [nextIndex]: false }));
  };

  const handleDuplicatePack = (index: number) => {
    const source = packs[index];
    if (!source) return;
    const clone: ClientPackData = {
      ...source,
      eventLabel: '',
      features: [...(source.features || [])],
    };
    const next = [...packs];
    next.splice(index + 1, 0, clone);
    onChange(next);
    setCollapsedMap((prev) => ({ ...prev, [index + 1]: false }));
  };

  const handleRemovePack = (index: number) => {
    onChange(packs.filter((_, i) => i !== index));
    setCollapsedMap({});
    setFeatureInputs({});
  };

  const updatePackAt = (index: number, patch: Partial<ClientPackData>) => {
    onChange(packs.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  };

  const handleSwitchPackType = (index: number, nextType: 'standard' | 'custom') => {
    const current = packs[index];
    if (!current || current.type === nextType) return;

    if (nextType === 'standard') {
      const first = studioPacks[0];
      if (first) {
        updatePackAt(index, {
          type: 'standard',
          packId: first.id,
          title: first.title,
          subtitle: first.subtitle || '',
          price: current.price || first.price || '',
          features: [...(first.features || [])],
        });
      } else {
        updatePackAt(index, { type: 'standard' });
      }
    } else {
      updatePackAt(index, {
        type: 'custom',
        packId: undefined,
        title: 'Pack Personnalisé',
        subtitle: 'Sur mesure',
      });
    }
  };

  const handleSelectStudioPack = (index: number, packId: string) => {
    const found = studioPacks.find((p) => p.id === packId);
    if (!found) return;
    const current = packs[index];
    updatePackAt(index, {
      type: 'standard',
      packId: found.id,
      title: found.title,
      subtitle: found.subtitle || '',
      price: found.price || current?.price || '',
      features: [...(found.features || [])],
    });
  };

  const handleAddFeature = (index: number) => {
    const trimmed = (featureInputs[index] || '').trim();
    const current = packs[index];
    if (!trimmed || !current) return;
    if (!current.features.includes(trimmed)) {
      updatePackAt(index, { features: [...current.features, trimmed] });
    }
    setFeatureInputs((prev) => ({ ...prev, [index]: '' }));
  };

  const handleRemoveFeature = (packIndex: number, featIndex: number) => {
    const current = packs[packIndex];
    if (!current) return;
    updatePackAt(packIndex, {
      features: current.features.filter((_, i) => i !== featIndex),
    });
  };

  const handleToggleOptionAddon = (packIndex: number, optionText: string) => {
    const current = packs[packIndex];
    if (!current) return;
    const exists = current.features.includes(optionText);
    updatePackAt(packIndex, {
      features: exists
        ? current.features.filter((f) => f !== optionText)
        : [...current.features, optionText],
    });
  };

  return (
    <div className="space-y-4">
      {/* Add Pack Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddStandardPack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-teal/40 bg-teal/10 hover:bg-teal/20 text-xs text-teal font-medium transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Studio Pack</span>
          </button>

          <button
            type="button"
            onClick={handleAddCustomPack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border border-white/15 bg-[#182024] hover:border-teal/40 hover:text-teal text-xs text-[#F4F7F8] font-medium transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal" />
            <span>Add Personalized Pack</span>
          </button>
        </div>

        {packs.length > 0 && (
          <span className="text-[11px] font-mono text-[#94A3AD]">
            {packs.length} {packs.length === 1 ? 'pack assigned' : 'packs assigned'}
          </span>
        )}
      </div>

      {/* Empty State */}
      {packs.length === 0 ? (
        <div className="p-4 bg-[#182024]/40 border border-white/[0.06] rounded-xs text-xs text-[#94A3AD]">
          No wedding pack assigned yet. Add one or multiple packs (for example, <strong className="text-white/90">Pack Basic for Wteya</strong> + <strong className="text-white/90">Pack Basic for Mariage</strong>, or a custom pack).
        </div>
      ) : (
        <div className="space-y-3">
          {packs.map((pack, idx) => {
            const isCollapsed = !!collapsedMap[idx];
            const selectedStudioPack =
              pack.type === 'standard'
                ? studioPacks.find(
                    (p) =>
                      (pack.packId && p.id === pack.packId) ||
                      (pack.title && p.title.toLowerCase() === pack.title.toLowerCase())
                  )
                : undefined;

            return (
              <div
                key={idx}
                className={`bg-[#182024]/75 border rounded-xs overflow-hidden transition-colors ${
                  pack.type === 'custom' ? 'border-teal/35' : 'border-white/10'
                }`}
              >
                {/* Pack Card Header */}
                <div className="px-4 py-3 bg-[#141B1F] border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedMap((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <span className="px-1.5 py-0.5 rounded-xs bg-teal/15 border border-teal/30 text-[10px] font-mono font-semibold text-teal shrink-0">
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-white truncate">
                      {pack.title || 'Untitled Pack'}
                    </span>
                    {pack.eventLabel && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0C1013] border border-teal/30 text-[10px] font-mono text-teal shrink-0">
                        <Calendar className="w-2.5 h-2.5" />
                        <span>{pack.eventLabel}</span>
                      </span>
                    )}
                    {pack.type === 'custom' && (
                      <span className="px-1.5 py-0.5 rounded-xs bg-white/5 border border-white/10 text-[10px] font-mono text-[#94A3AD] shrink-0">
                        Personalized
                      </span>
                    )}
                    {pack.price && (
                      <span className="text-[11px] font-mono text-[#94A3AD] hidden sm:inline shrink-0">
                        · {pack.price}
                      </span>
                    )}
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDuplicatePack(idx)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-xs bg-[#0C1013] hover:bg-teal/15 border border-white/10 hover:border-teal/40 text-[11px] text-[#94A3AD] hover:text-teal transition-colors cursor-pointer"
                      title="Duplicate this pack (e.g. for a second night)"
                    >
                      <Copy className="w-3 h-3" />
                      <span className="hidden sm:inline">Duplicate</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedMap((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="p-1.5 text-[#94A3AD] hover:text-white rounded-xs hover:bg-white/5 transition-colors cursor-pointer"
                      title={isCollapsed ? 'Expand pack' : 'Collapse pack'}
                    >
                      {isCollapsed ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemovePack(idx)}
                      className="p-1.5 text-[#94A3AD] hover:text-red-400 hover:bg-red-500/10 rounded-xs transition-colors cursor-pointer"
                      title="Remove pack"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Pack Card Body */}
                {!isCollapsed && (
                  <div className={`${compact ? 'p-3.5' : 'p-4'} space-y-4`}>
                    {/* Pack Type + Celebration / Night Label Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Event / Night Label */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#94A3AD]">
                          Celebration / Night (e.g. Wteya, Mariage, Henna)
                        </label>
                        <input
                          type="text"
                          value={pack.eventLabel || ''}
                          onChange={(e) => updatePackAt(idx, { eventLabel: e.target.value })}
                          placeholder="e.g. Wteya, Mariage, Henna..."
                          className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal"
                        />
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {EVENT_PRESETS.map((preset) => {
                            const active =
                              (pack.eventLabel || '').trim().toLowerCase() ===
                              preset.toLowerCase();
                            return (
                              <button
                                key={preset}
                                type="button"
                                onClick={() =>
                                  updatePackAt(idx, {
                                    eventLabel: active ? '' : preset,
                                  })
                                }
                                className={`px-2 py-0.5 rounded-xs text-[10px] border transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-teal/20 border-teal text-teal font-medium'
                                    : 'bg-[#0C1013] border-white/10 text-[#94A3AD] hover:border-white/25 hover:text-white'
                                }`}
                              >
                                {preset}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Pack Type Toggle */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#94A3AD]">
                          Pack Mode
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSwitchPackType(idx, 'standard')}
                            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xs border text-xs transition-all cursor-pointer ${
                              pack.type === 'standard'
                                ? 'bg-teal/15 border-teal text-teal font-medium'
                                : 'bg-[#0C1013] border-white/10 text-[#94A3AD] hover:text-white'
                            }`}
                          >
                            <Package className="w-3.5 h-3.5" />
                            <span>Studio Pack</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSwitchPackType(idx, 'custom')}
                            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xs border text-xs transition-all cursor-pointer ${
                              pack.type === 'custom'
                                ? 'bg-teal/15 border-teal text-teal font-medium'
                                : 'bg-[#0C1013] border-white/10 text-[#94A3AD] hover:text-white'
                            }`}
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>Personalized</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Standard Pack Fields */}
                    {pack.type === 'standard' ? (
                      <>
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
                                onChange={(e) => handleSelectStudioPack(idx, e.target.value)}
                                className="w-full bg-[#0C1013] text-white border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal cursor-pointer"
                              >
                                {!selectedStudioPack && (
                                  <option value="">{pack.title || 'Choose a pack...'}</option>
                                )}
                                {studioPacks.map((sp) => (
                                  <option key={sp.id} value={sp.id}>
                                    {sp.title} {sp.subtitle ? `— ${sp.subtitle}` : ''}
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
                              value={pack.price || ''}
                              onChange={(e) => updatePackAt(idx, { price: e.target.value })}
                              placeholder="e.g. 2 500 DT"
                              className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal"
                            />
                          </div>
                        </div>

                        {/* Quick Add-ons */}
                        {selectedStudioPack &&
                          selectedStudioPack.options &&
                          selectedStudioPack.options.length > 0 && (
                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#94A3AD]">
                                Quick Add-on Options
                              </label>
                              <div className="flex flex-wrap gap-1.5">
                                {selectedStudioPack.options.map((opt) => {
                                  const active = pack.features.includes(opt);
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => handleToggleOptionAddon(idx, opt)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xs text-[11px] border transition-all cursor-pointer ${
                                        active
                                          ? 'bg-teal/15 border-teal text-teal font-medium'
                                          : 'bg-[#0C1013] border-white/10 text-[#94A3AD] hover:border-white/25 hover:text-white'
                                      }`}
                                    >
                                      {active ? (
                                        <Check className="w-3 h-3" />
                                      ) : (
                                        <Plus className="w-3 h-3" />
                                      )}
                                      <span>{opt}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                      </>
                    ) : (
                      /* Custom Pack Fields */
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#94A3AD]">
                            Custom Pack Name <span className="text-teal">*</span>
                          </label>
                          <input
                            type="text"
                            value={pack.title}
                            onChange={(e) => updatePackAt(idx, { title: e.target.value })}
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
                            value={pack.subtitle || ''}
                            onChange={(e) => updatePackAt(idx, { subtitle: e.target.value })}
                            placeholder="e.g. Soirée Complète"
                            className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-medium text-[#94A3AD]">
                            Agreed Price (Optional)
                          </label>
                          <input
                            type="text"
                            value={pack.price || ''}
                            onChange={(e) => updatePackAt(idx, { price: e.target.value })}
                            placeholder="e.g. 3 200 DT"
                            className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal"
                          />
                        </div>
                      </div>
                    )}

                    {/* Included Deliverables */}
                    <div className="space-y-2">
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-[#94A3AD]">
                        Included Services ({pack.features.length})
                      </label>
                      {pack.features.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {pack.features.map((feat, fIdx) => (
                            <span
                              key={`${feat}-${fIdx}`}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs bg-[#0C1013] border border-teal/30 text-[11px] text-[#F4F7F8]"
                            >
                              <Check className="w-3 h-3 text-teal shrink-0" />
                              <span>{feat}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveFeature(idx, fIdx)}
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
                          value={featureInputs[idx] || ''}
                          onChange={(e) =>
                            setFeatureInputs((prev) => ({ ...prev, [idx]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddFeature(idx);
                            }
                          }}
                          placeholder="Add deliverable or option and press Enter..."
                          className="flex-1 bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-1.5 text-xs focus:outline-none focus:border-teal"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddFeature(idx)}
                          className="px-3 py-1.5 bg-[#0C1013] hover:bg-teal/15 border border-white/10 hover:border-teal/40 text-xs text-teal rounded-xs transition-colors cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Pack Notes */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#94A3AD]">
                        Notes for this Pack / Night (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={pack.notes || ''}
                        onChange={(e) => updatePackAt(idx, { notes: e.target.value })}
                        placeholder="e.g. 2 photographers + 1 videographer, venue or timing details..."
                        className="w-full bg-[#0C1013] text-white placeholder:text-white/30 border border-white/10 rounded-xs px-3 py-2 text-xs focus:outline-none focus:border-teal resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ClientPackSelector;
