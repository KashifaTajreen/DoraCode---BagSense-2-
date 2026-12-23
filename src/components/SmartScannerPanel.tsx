import React from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Radar,
  PackageCheck,
  PackageMinus,
  Activity,
} from 'lucide-react';
import type { EssentialItem, ScanPhase } from '../types/bagsense';

interface SmartScannerPanelProps {
  items: EssentialItem[];
  scanPhase: ScanPhase;
  scanProgress: number;
  lastScanTime: string | null;
  onToggleInBag: (id: string) => void;
  onLocateItem: (id: string) => void;
  onRunScan: () => void;
}

export const SmartScannerPanel: React.FC<SmartScannerPanelProps> = ({
  items,
  scanPhase,
  scanProgress,
  lastScanTime,
  onToggleInBag,
  onLocateItem,
  onRunScan,
}) => {
  const requiredItems = items.filter((item) => item.required);
  const presentItems = requiredItems.filter((item) => item.inBag);
  const missingItems = requiredItems.filter((item) => !item.inBag);

  return (
    <div className="space-y-4">
      {/* Scanner Telemetry Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-sky-50/70 p-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-white shadow-sm">
            <Activity className={`h-4 w-4 ${scanPhase === 'scanning' ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <p className="text-xs font-bold tracking-wide text-sky-900 uppercase">
              Smart Bag Scanner
            </p>
            <p className="text-xs text-slate-500">
              {scanPhase === 'scanning'
                ? 'Pinging simulated BLE tags inside 4D pocket...'
                : lastScanTime
                ? `Last scan completed at ${lastScanTime}`
                : 'Tap "Scan My Bag" to run a simulated sensor sweep'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRunScan}
          disabled={scanPhase === 'scanning'}
          className="cursor-pointer rounded-xl border border-sky-200 bg-white px-3.5 py-1.5 text-xs font-bold text-sky-700 shadow-xs transition hover:bg-sky-50 disabled:opacity-50"
        >
          {scanPhase === 'scanning' ? `${scanProgress}%` : 'Re-Scan'}
        </button>
      </div>

      {/* Animated Scan Progress Bar */}
      {scanPhase === 'scanning' && (
        <div className="rounded-2xl border border-cyan-200 bg-cyan-50/70 p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-cyan-800">
            <span>Sweeping RFID & BLE Frequencies...</span>
            <span className="font-mono-tech">{scanProgress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-cyan-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-150"
              style={{ width: `${scanProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Missing Items Section */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-rose-600 uppercase">
            <AlertCircle className="h-3.5 w-3.5" />
            Missing Essentials ({missingItems.length})
          </h3>
          {missingItems.length > 0 && (
            <span className="text-[11px] font-medium text-slate-400">
              Click Locate to track on radar
            </span>
          )}
        </div>

        {missingItems.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>No missing essentials! Every required item is detected inside your bag.</span>
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {missingItems.map((item) => (
              <div
                key={item.id}
                className="group flex items-center justify-between gap-2 rounded-2xl border border-rose-200/80 bg-rose-50/50 p-3 transition hover:border-rose-300 hover:bg-rose-50"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg shadow-xs">
                    {item.emoji}
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 animate-ping rounded-full bg-rose-400" />
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-800">{item.name}</p>
                    <p className="truncate text-[11px] text-rose-600">
                      {item.roomZone} • {item.distanceMeters}m away
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onLocateItem(item.id)}
                    title="Find on Radar"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-sky-500 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-sky-600"
                  >
                    <Radar className="h-3.5 w-3.5" />
                    Locate
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleInBag(item.id)}
                    title="Simulate packing item into bag"
                    className="inline-flex cursor-pointer items-center rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <PackageCheck className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Present Items Section */}
      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-700 uppercase">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Detected in Bag ({presentItems.length})
        </h3>

        {presentItems.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
            No required items detected inside the bag yet.
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {presentItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-3 transition hover:bg-emerald-50/80"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg shadow-xs">
                    {item.emoji}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{item.name}</p>
                    <p className="font-mono-tech truncate text-[11px] text-emerald-600">
                      {item.bleTagId} • Signal {item.signalStrength}%
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleInBag(item.id)}
                  title="Simulate taking item out of bag"
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                >
                  <PackageMinus className="h-3.5 w-3.5" />
                  Unpack
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
