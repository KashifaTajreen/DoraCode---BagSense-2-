import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Star,
  CheckSquare,
  Square,
  Pencil,
  Check,
} from 'lucide-react';
import type { EssentialItem, ItemCategory } from '../types/bagsense';

interface DailyChecklistPanelProps {
  items: EssentialItem[];
  onAddItem: (item: {
    name: string;
    emoji: string;
    category: ItemCategory;
    required: boolean;
    lastKnownLocation: string;
  }) => void;
  onRemoveItem: (id: string) => void;
  onToggleRequired: (id: string) => void;
  onToggleInBag: (id: string) => void;
  onUpdateItem: (id: string, updates: Partial<EssentialItem>) => void;
}

const EMOJI_PRESETS = ['🎒', '💻', '📓', '🧮', '💧', '🪪', '🎧', '🥽', '👟', '✏️', '☂️', '🔑', '🕶️', '🔋'];

export const DailyChecklistPanel: React.FC<DailyChecklistPanelProps> = ({
  items,
  onAddItem,
  onRemoveItem,
  onToggleRequired,
  onToggleInBag,
  onUpdateItem,
}) => {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🎒');
  const [category, setCategory] = useState<ItemCategory>('daily');
  const [location, setLocation] = useState('Study Desk');
  const [required, setRequired] = useState(true);
  const [filter, setFilter] = useState<'all' | 'required' | 'missing'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAddItem({
      name: trimmed,
      emoji,
      category,
      required,
      lastKnownLocation: location.trim() || 'Room Desk',
    });
    setName('');
  };

  const startEdit = (item: EssentialItem) => {
    setEditingId(item.id);
    setEditName(item.name);
  };

  const saveEdit = (id: string) => {
    if (editName.trim()) {
      onUpdateItem(id, { name: editName.trim() });
    }
    setEditingId(null);
  };

  const filteredItems = items.filter((item) => {
    if (filter === 'required') return item.required;
    if (filter === 'missing') return item.required && !item.inBag;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Add Custom Item Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-2xl border border-sky-100 bg-sky-50/70 p-3.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Choose icon"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            className="cursor-pointer rounded-xl border border-sky-200 bg-white px-2.5 py-2 text-base shadow-2xs focus:border-sky-400 focus:outline-none"
          >
            {EMOJI_PRESETS.map((em) => (
              <option key={em} value={em}>
                {em}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Add essential item (e.g. Power Bank)..."
            className="min-w-[180px] flex-1 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
          />

          <select
            aria-label="Item category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ItemCategory)}
            className="cursor-pointer rounded-xl border border-sky-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 focus:border-sky-400 focus:outline-none"
          >
            <option value="daily">Daily</option>
            <option value="study">Study</option>
            <option value="tech">Tech</option>
            <option value="sport">Sport</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-1 items-center gap-2">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Default location (e.g. Nightstand)"
              className="w-full max-w-[220px] rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
            />

            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-600">
              <input
                type="checkbox"
                checked={required}
                onChange={(e) => setRequired(e.target.checked)}
                className="h-3.5 w-3.5 accent-sky-500"
              />
              Required
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-sky-600 active:scale-[0.98]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Item
          </button>
        </div>
      </form>

      {/* Filter Pills */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(['all', 'required', 'missing'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                filter === tab
                  ? 'bg-sky-500 text-white shadow-xs'
                  : 'bg-sky-50 text-slate-600 hover:bg-sky-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-400">{filteredItems.length} items</span>
      </div>

      {/* Checklist Items */}
      <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className={`flex items-center justify-between gap-2 rounded-2xl border p-2.5 transition ${
              item.inBag
                ? 'border-sky-100 bg-white/90'
                : item.required
                ? 'border-amber-200/80 bg-amber-50/40'
                : 'border-slate-100 bg-slate-50/60'
            }`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleInBag(item.id)}
                title={item.inBag ? 'In Bag (click to unpack)' : 'Not in bag (click to pack)'}
                className="cursor-pointer text-sky-500 transition hover:scale-110"
              >
                {item.inBag ? (
                  <CheckSquare className="h-5 w-5 text-emerald-500" />
                ) : (
                  <Square className="h-5 w-5 text-slate-300" />
                )}
              </button>

              <span className="text-lg">{item.emoji}</span>

              <div className="min-w-0 flex-1">
                {editingId === item.id ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit(item.id)}
                      className="w-full rounded-lg border border-sky-300 bg-white px-2 py-0.5 text-xs font-semibold text-slate-800 focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => saveEdit(item.id)}
                      className="cursor-pointer rounded-lg bg-emerald-500 p-1 text-white"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <p
                      className={`truncate text-sm font-semibold ${
                        item.inBag ? 'text-slate-800' : 'text-slate-700'
                      }`}
                    >
                      {item.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {item.category.toUpperCase()} • {item.lastKnownLocation}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onToggleRequired(item.id)}
                title={item.required ? 'Required today' : 'Optional item'}
                className={`cursor-pointer rounded-xl p-1.5 transition ${
                  item.required
                    ? 'bg-amber-100 text-amber-500'
                    : 'text-slate-300 hover:bg-slate-100 hover:text-slate-500'
                }`}
              >
                <Star className="h-4 w-4" fill={item.required ? 'currentColor' : 'none'} />
              </button>

              <button
                type="button"
                onClick={() => startEdit(item)}
                title="Rename item"
                className="cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-sky-50 hover:text-sky-600"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onRemoveItem(item.id)}
                title="Remove item"
                className="cursor-pointer rounded-xl p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
