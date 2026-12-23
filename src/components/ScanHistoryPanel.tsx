import React from 'react';
import { History, CheckCircle2, AlertCircle, Trash2, Calendar, Clock } from 'lucide-react';
import type { ScanHistoryEntry } from '../types/bagsense';

interface ScanHistoryPanelProps {
  history: ScanHistoryEntry[];
  onClearHistory: () => void;
}

export const ScanHistoryPanel: React.FC<ScanHistoryPanelProps> = ({
  history,
  onClearHistory,
}) => {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-100 bg-sky-50/70 p-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-white shadow-sm">
            <History className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-wide text-sky-900 uppercase">
              Scan History Log
            </p>
            <p className="text-xs text-slate-500">
              {history.length === 0
                ? 'No scans recorded yet'
                : `${history.length} saved ${history.length === 1 ? 'scan' : 'scans'} in localStorage`}
            </p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 shadow-2xs transition hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear History
          </button>
        )}
      </div>

      {/* Empty State or History Cards */}
      {history.length === 0 ? (
        <div className="rounded-3xl border border-sky-100 bg-white/80 p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
            <History className="h-6 w-6" />
          </div>
          <p className="text-sm font-bold text-slate-700">No scan records yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Click <span className="font-semibold text-sky-600">Scan My Bag</span> to record your
            first telemetry snapshot.
          </p>
        </div>
      ) : (
        <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {history.map((entry) => {
            const isReady = entry.completionPercent === 100;
            return (
              <div
                key={entry.id}
                className={`rounded-2xl border p-4 shadow-2xs transition ${
                  isReady
                    ? 'border-emerald-200/80 bg-gradient-to-br from-emerald-50/40 via-white to-sky-50/30'
                    : 'border-sky-100 bg-white/95 hover:border-sky-200'
                }`}
              >
                {/* Card Top Row: Date, Time & Completion % */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                      <Calendar className="h-3.5 w-3.5 text-sky-500" />
                      {entry.date}
                    </span>
                    <span className="font-mono-tech inline-flex items-center gap-1 text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-cyan-500" />
                      {entry.time}
                    </span>
                    <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                      {entry.dayLabel}
                    </span>
                  </div>

                  <span
                    className={`font-mono-tech inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isReady
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {isReady ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5" />
                    )}
                    {entry.completionPercent}% Ready
                  </span>
                </div>

                {/* Detected & Missing Items */}
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-xl bg-emerald-50/50 p-2.5">
                    <p className="mb-1.5 text-[10px] font-bold tracking-wider text-emerald-700 uppercase">
                      Detected ({entry.detectedItems.length})
                    </p>
                    {entry.detectedItems.length === 0 ? (
                      <p className="text-[11px] text-slate-400">None detected</p>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {entry.detectedItems.map((item) => (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200/70"
                          >
                            <span>{item.emoji}</span>
                            <span>{item.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-rose-50/50 p-2.5">
                    <p className="mb-1.5 text-[10px] font-bold tracking-wider text-rose-700 uppercase">
                      Missing ({entry.missingItems.length})
                    </p>
                    {entry.missingItems.length === 0 ? (
                      <p className="text-[11px] font-medium text-emerald-600">
                        Zero missing items!
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {entry.missingItems.map((item) => (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-rose-800 ring-1 ring-rose-200/70"
                          >
                            <span>{item.emoji}</span>
                            <span>{item.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
