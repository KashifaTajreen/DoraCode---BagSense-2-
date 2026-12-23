import React from 'react';
import { CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';

interface ReadyStatusBannerProps {
  completionPercent: number;
  packedRequiredCount: number;
  totalRequiredCount: number;
  activeDayLabel: string;
}

export const ReadyStatusBanner: React.FC<ReadyStatusBannerProps> = ({
  completionPercent,
  packedRequiredCount,
  totalRequiredCount,
  activeDayLabel,
}) => {
  const isReady = completionPercent === 100 && totalRequiredCount > 0;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPercent / 100) * circumference;

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border p-4 transition-all duration-500 ${
        isReady
          ? 'border-emerald-200 bg-gradient-to-r from-emerald-50/95 via-white to-sky-50/95 shadow-[0_12px_32px_rgba(16,185,129,0.14)]'
          : 'border-sky-200/80 bg-white/85 shadow-[0_12px_32px_rgba(14,165,233,0.08)]'
      } backdrop-blur-xl`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {/* Circular Gauge */}
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
            <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke={isReady ? '#d1fae5' : '#e0f2fe'}
                strokeWidth="6"
              />
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke={isReady ? '#10b981' : '#0ea5e9'}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <span
              className={`font-mono-tech absolute text-sm font-bold ${
                isReady ? 'text-emerald-700' : 'text-sky-700'
              }`}
            >
              {completionPercent}%
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              {isReady ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Ready-to-Go!
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Loadout Incomplete
                </span>
              )}
              <span className="text-xs font-medium text-slate-400">• {activeDayLabel}</span>
            </div>

            <h2 className="mt-1 text-base font-bold text-slate-800 sm:text-lg">
              {isReady
                ? 'Forgetting Bird: All essentials secured!'
                : `${packedRequiredCount} of ${totalRequiredCount} required items packed`}
            </h2>

            <p className="text-xs text-slate-500">
              {isReady
                ? 'Zero forgotten items detected. You are cleared for departure.'
                : 'Scan your bag or use Find My Item to locate missing gear.'}
            </p>
          </div>
        </div>

        {isReady && (
          <div className="hidden shrink-0 items-center gap-1.5 rounded-2xl bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-700 sm:inline-flex">
            <Sparkles className="h-4 w-4 animate-pulse text-emerald-500" />
            <span>100% VERIFIED</span>
          </div>
        )}
      </div>

      {/* Progress bar strip */}
      <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-sky-100">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            isReady
              ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
              : 'bg-gradient-to-r from-sky-400 via-blue-500 to-cyan-400'
          }`}
          style={{ width: `${completionPercent}%` }}
        />
      </div>
    </div>
  );
};
