import React from 'react';
import {
  Bluetooth,
  MapPin,
  Volume2,
  PackageCheck,
  Radio,
  Clock,
  Signal,
} from 'lucide-react';
import type { EssentialItem } from '../types/bagsense';

interface FindMyItemPanelProps {
  items: EssentialItem[];
  selectedItemId: string | null;
  ringingItemId: string | null;
  onSelectItem: (id: string) => void;
  onRingTag: (id: string) => void;
  onMarkPacked: (id: string) => void;
}

export const FindMyItemPanel: React.FC<FindMyItemPanelProps> = ({
  items,
  selectedItemId,
  ringingItemId,
  onSelectItem,
  onRingTag,
  onMarkPacked,
}) => {
  const missingItems = items.filter((i) => !i.inBag);
  const trackableItems = missingItems.length > 0 ? missingItems : items;
  const activeItem =
    items.find((i) => i.id === selectedItemId) ?? trackableItems[0] ?? null;

  if (!activeItem) {
    return (
      <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-6 text-center text-sm text-slate-500">
        No items available to track. Add items in the Daily Checklist!
      </div>
    );
  }

  const isRinging = ringingItemId === activeItem.id;
  // Convert simulated distance (0.2m - 10m) & angle into radar coordinates (percentage 15..85)
  const normDist = Math.min(1, Math.max(0.12, activeItem.distanceMeters / 10));
  const rad = (activeItem.angleDeg * Math.PI) / 180;
  const blipX = 50 + Math.cos(rad) * normDist * 38;
  const blipY = 50 + Math.sin(rad) * normDist * 38;

  return (
    <div className="space-y-4">
      {/* Simulation Disclaimer Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-100 bg-sky-50/80 px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-sky-800">
          <Bluetooth className="h-4 w-4 text-sky-600" />
          <span>Find My Item • Simulated Bluetooth & Location Radar</span>
        </div>
        <span className="font-mono-tech rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-sky-600 shadow-2xs">
          SIMULATION MODE
        </span>
      </div>

      {/* Item Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {trackableItems.map((item) => {
          const selected = item.id === activeItem.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                selected
                  ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                  : 'border-sky-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50'
              }`}
            >
              <span>{item.emoji}</span>
              <span>{item.name}</span>
              {!item.inBag && (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    selected ? 'bg-amber-200' : 'bg-rose-500'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Radar + Telemetry Card */}
      <div className="grid items-center gap-5 rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50/70 via-white to-cyan-50/60 p-4 sm:grid-cols-[220px_1fr]">
        {/* Animated Radar */}
        <div className="relative mx-auto flex h-48 w-48 items-center justify-center rounded-full border border-sky-200 bg-slate-950 shadow-inner">
          {/* Concentric rings */}
          <div className="absolute h-36 w-36 rounded-full border border-sky-400/25" />
          <div className="absolute h-24 w-24 rounded-full border border-sky-400/30" />
          <div className="absolute h-12 w-12 rounded-full border border-sky-400/40" />
          {/* Crosshairs */}
          <div className="absolute h-full w-px bg-sky-400/15" />
          <div className="absolute h-px w-full bg-sky-400/15" />

          {/* Rotating Sweep Cone */}
          <div
            className="animate-radar-sweep absolute inset-0 rounded-full"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(56, 189, 248, 0.35) 0deg, rgba(56, 189, 248, 0) 65deg, transparent 360deg)',
            }}
          />

          {/* Center Bag Origin */}
          <div className="z-10 flex h-6 w-6 items-center justify-center rounded-full bg-sky-500/30 ring-2 ring-sky-400">
            <div className="h-2 w-2 rounded-full bg-sky-300" />
          </div>

          {/* Target Blip */}
          <div
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-500"
            style={{ left: `${blipX}%`, top: `${blipY}%` }}
          >
            {isRinging && (
              <>
                <span className="animate-pulse-ring absolute -inset-3 rounded-full border-2 border-amber-400" />
                <span
                  className="animate-pulse-ring absolute -inset-3 rounded-full border-2 border-cyan-300"
                  style={{ animationDelay: '0.5s' }}
                />
              </>
            )}
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full text-sm shadow-lg ring-2 ${
                activeItem.inBag
                  ? 'bg-emerald-500 ring-emerald-200'
                  : isRinging
                  ? 'animate-bounce bg-amber-400 ring-amber-100'
                  : 'bg-rose-500 ring-rose-200'
              }`}
            >
              {activeItem.emoji}
            </div>
          </div>
        </div>

        {/* Item Telemetry Details */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-mono-tech text-[11px] font-semibold text-sky-600">
                {activeItem.bleTagId}
              </span>
              <h3 className="text-lg font-bold text-slate-800">
                {activeItem.emoji} {activeItem.name}
              </h3>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                activeItem.inBag
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-rose-100 text-rose-700'
              }`}
            >
              {activeItem.inBag ? 'Inside Bag' : 'Missing'}
            </span>
          </div>

          <div className="grid gap-2 rounded-2xl border border-sky-100 bg-white/90 p-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin className="h-4 w-4 shrink-0 text-sky-500" />
              <span>
                <strong>Last Known:</strong> {activeItem.lastKnownLocation}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Radio className="h-3.5 w-3.5 text-cyan-500" />
                {activeItem.distanceMeters}m away
              </span>
              <span className="inline-flex items-center gap-1">
                <Signal className="h-3.5 w-3.5 text-sky-500" />
                Signal {activeItem.signalStrength}%
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {activeItem.lastSeenMinutesAgo === 0
                  ? 'Just now'
                  : `${activeItem.lastSeenMinutesAgo}m ago`}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onRingTag(activeItem.id)}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm transition active:scale-[0.98] ${
                isRinging
                  ? 'bg-amber-500 shadow-amber-500/30'
                  : 'bg-sky-500 shadow-sky-500/25 hover:bg-sky-600'
              }`}
            >
              <Volume2 className={`h-4 w-4 ${isRinging ? 'animate-bounce' : ''}`} />
              {isRinging ? 'Ringing Bluetooth Tag...' : 'Ring Bluetooth Tag'}
            </button>

            {!activeItem.inBag && (
              <button
                type="button"
                onClick={() => onMarkPacked(activeItem.id)}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
              >
                <PackageCheck className="h-4 w-4" />
                Found & Pack
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
