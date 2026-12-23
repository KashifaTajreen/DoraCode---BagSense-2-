import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ScanLine,
  Radar,
  ListChecks,
  CalendarDays,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  BellRing,
  History,
} from 'lucide-react';
import { Backpack3D } from './components/Backpack3D';
import { ReadyStatusBanner } from './components/ReadyStatusBanner';
import { SmartScannerPanel } from './components/SmartScannerPanel';
import { FindMyItemPanel } from './components/FindMyItemPanel';
import { DailyChecklistPanel } from './components/DailyChecklistPanel';
import { SmartTimetablePanel } from './components/SmartTimetablePanel';
import { ScanHistoryPanel } from './components/ScanHistoryPanel';
import { DEFAULT_ITEMS, DEFAULT_TIMETABLE, getTodayDayKey } from './data/defaultData';
import type {
  DayKey,
  DaySchedule,
  EssentialItem,
  GadgetTab,
  ItemCategory,
  ScanHistoryEntry,
  ScanPhase,
} from './types/bagsense';
import {
  playClickChirp,
  playScanCompleteSound,
  playScanStartSound,
  playTagRingSound,
} from './utils/soundFx';

const STORAGE_KEYS = {
  items: 'bagsense_items_v1',
  schedule: 'bagsense_schedule_v1',
  day: 'bagsense_selected_day_v1',
  muted: 'bagsense_muted_v1',
  history: 'bagsense_scan_history_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function App() {
  const [items, setItems] = useState<EssentialItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.items, DEFAULT_ITEMS)
  );
  const [schedule, setSchedule] = useState<DaySchedule[]>(() =>
    loadFromStorage(STORAGE_KEYS.schedule, DEFAULT_TIMETABLE)
  );
  const [selectedDay, setSelectedDay] = useState<DayKey>(() =>
    loadFromStorage(STORAGE_KEYS.day, getTodayDayKey())
  );
  const [muted, setMuted] = useState<boolean>(() =>
    loadFromStorage(STORAGE_KEYS.muted, false)
  );
  const [scanHistory, setScanHistory] = useState<ScanHistoryEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.history, [])
  );

  const [activeTab, setActiveTab] = useState<GadgetTab>('scanner');
  const [scanPhase, setScanPhase] = useState<ScanPhase>('idle');
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [lastScanTime, setLastScanTime] = useState<string | null>(null);
  const [selectedRadarItemId, setSelectedRadarItemId] = useState<string | null>(null);
  const [ringingItemId, setRingingItemId] = useState<string | null>(null);
  const [gadgetNotice, setGadgetNotice] = useState<string | null>(null);

  const prevReadyRef = useRef<boolean>(false);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.schedule, JSON.stringify(schedule));
    } catch {
      // ignore
    }
  }, [schedule]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.day, JSON.stringify(selectedDay));
    } catch {
      // ignore
    }
  }, [selectedDay]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.muted, JSON.stringify(muted));
    } catch {
      // ignore
    }
  }, [muted]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(scanHistory));
    } catch {
      // ignore
    }
  }, [scanHistory]);

  const showNotice = (msg: string) => {
    setGadgetNotice(msg);
  };

  useEffect(() => {
    if (!gadgetNotice) return;
    const t = setTimeout(() => setGadgetNotice(null), 3200);
    return () => clearTimeout(t);
  }, [gadgetNotice]);

  // Derived Readiness Metrics
  const { requiredItems, packedRequiredCount, completionPercent, missingCount } = useMemo(() => {
    const req = items.filter((i) => i.required);
    const packed = req.filter((i) => i.inBag).length;
    const pct = req.length === 0 ? 100 : Math.round((packed / req.length) * 100);
    return {
      requiredItems: req,
      packedRequiredCount: packed,
      completionPercent: pct,
      missingCount: req.length - packed,
    };
  }, [items]);

  const activeDayObj = useMemo(
    () => schedule.find((d) => d.day === selectedDay) ?? schedule[0],
    [schedule, selectedDay]
  );

  const latestSnapshotRef = useRef({
    requiredItems,
    completionPercent,
    missingCount,
    dayLabel: activeDayObj.label,
  });

  useEffect(() => {
    latestSnapshotRef.current = {
      requiredItems,
      completionPercent,
      missingCount,
      dayLabel: activeDayObj.label,
    };
  }, [requiredItems, completionPercent, missingCount, activeDayObj.label]);

  // Trigger celebratory confetti when reaching 100%
  useEffect(() => {
    const isNowReady = completionPercent === 100 && requiredItems.length > 0;
    if (isNowReady && !prevReadyRef.current) {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#38bdf8', '#0ea5e9', '#10b981', '#fbbf24', '#ffffff'],
      });
    }
    prevReadyRef.current = isNowReady;
  }, [completionPercent, requiredItems.length]);

  // Smart Bag Scanner Simulation
  const handleRunScan = () => {
    if (scanPhase === 'scanning') return;
    playScanStartSound(muted);
    setActiveTab('scanner');
    setScanPhase('scanning');
    setScanProgress(10);

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + 15;
      });
    }, 180);

    setTimeout(() => {
      clearInterval(interval);
      setScanProgress(100);
      setScanPhase('complete');
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const dateStr = now.toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      setLastScanTime(timeStr);

      const snapshot = latestSnapshotRef.current;
      const detected = snapshot.requiredItems
        .filter((i) => i.inBag)
        .map((i) => ({ id: i.id, name: i.name, emoji: i.emoji }));
      const missing = snapshot.requiredItems
        .filter((i) => !i.inBag)
        .map((i) => ({ id: i.id, name: i.name, emoji: i.emoji }));

      const entry: ScanHistoryEntry = {
        id: `scan-${now.getTime()}`,
        date: dateStr,
        time: timeStr,
        timestamp: now.getTime(),
        dayLabel: snapshot.dayLabel,
        detectedItems: detected,
        missingItems: missing,
        completionPercent: snapshot.completionPercent,
      };
      setScanHistory((prev) => [entry, ...prev]);

      const ready = snapshot.missingCount === 0 && snapshot.requiredItems.length > 0;
      playScanCompleteSound(muted, ready);
      showNotice(
        ready
          ? 'Scan complete: All required items verified inside your bag!'
          : `Scan complete: ${snapshot.missingCount} required item(s) missing.`
      );
    }, 1450);
  };

  // Toggle item packed/unpacked
  const handleToggleInBag = (id: string) => {
    playClickChirp(muted);
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextInBag = !item.inBag;
        return {
          ...item,
          inBag: nextInBag,
          distanceMeters: nextInBag ? 0.2 : Number((2.2 + Math.random() * 5).toFixed(1)),
          signalStrength: nextInBag ? 97 : Math.floor(45 + Math.random() * 35),
          lastSeenMinutesAgo: nextInBag ? 0 : Math.floor(2 + Math.random() * 15),
          lastKnownLocation: nextInBag
            ? 'Inside Main 4D Compartment'
            : item.lastKnownLocation.startsWith('Inside')
            ? 'Study Desk • Near Lamp'
            : item.lastKnownLocation,
        };
      })
    );
  };

  const handleLocateItem = (id: string) => {
    playClickChirp(muted);
    setSelectedRadarItemId(id);
    setActiveTab('radar');
  };

  const handleRingTag = (id: string) => {
    playTagRingSound(muted);
    setRingingItemId(id);
    const target = items.find((i) => i.id === id);
    showNotice(`Ringing simulated Bluetooth tag ${target?.bleTagId ?? ''} (${target?.name ?? ''})...`);
    setTimeout(() => {
      setRingingItemId((curr) => (curr === id ? null : curr));
    }, 2800);
  };

  const handleMarkPacked = (id: string) => {
    playScanCompleteSound(muted, true);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              inBag: true,
              distanceMeters: 0.2,
              signalStrength: 98,
              lastSeenMinutesAgo: 0,
              lastKnownLocation: 'Inside Main 4D Compartment',
            }
          : item
      )
    );
    showNotice('Item marked as found and packed into your bag!');
  };

  const handleAddItem = (newItem: {
    name: string;
    emoji: string;
    category: ItemCategory;
    required: boolean;
    lastKnownLocation: string;
  }) => {
    playClickChirp(muted);
    const created: EssentialItem = {
      id: `item-${Date.now()}`,
      name: newItem.name,
      emoji: newItem.emoji,
      category: newItem.category,
      inBag: false,
      required: newItem.required,
      lastKnownLocation: newItem.lastKnownLocation,
      roomZone: newItem.lastKnownLocation.split('•')[0].trim() || 'Room',
      distanceMeters: Number((2.0 + Math.random() * 5).toFixed(1)),
      signalStrength: Math.floor(55 + Math.random() * 30),
      bleTagId: `BLE-BS-${String(items.length + 1).padStart(2, '0')}`,
      lastSeenMinutesAgo: 3,
      angleDeg: Math.floor(Math.random() * 360),
    };
    setItems((prev) => [created, ...prev]);
    showNotice(`Added "${created.name}" to your checklist.`);
  };

  const handleRemoveItem = (id: string) => {
    playClickChirp(muted);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleRequired = (id: string) => {
    playClickChirp(muted);
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, required: !item.required } : item))
    );
  };

  const handleUpdateItem = (id: string, updates: Partial<EssentialItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  // Smart Timetable: Selecting a day automatically generates required items
  const syncItemsForDay = (day: DayKey, currentSchedule: DaySchedule[]) => {
    const dayData = currentSchedule.find((d) => d.day === day);
    if (!dayData) return;

    const requiredNames = new Set(
      dayData.classes.flatMap((c) => c.requiredItemNames.map((n) => n.toLowerCase()))
    );

    setItems((prev) => {
      const updated = prev.map((item) => ({
        ...item,
        required: requiredNames.has(item.name.toLowerCase()),
      }));

      // If any class requires an item that was deleted, re-create it automatically
      dayData.classes.forEach((cls) => {
        cls.requiredItemNames.forEach((reqName) => {
          const exists = updated.some((i) => i.name.toLowerCase() === reqName.toLowerCase());
          if (!exists) {
            updated.push({
              id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: reqName,
              emoji: '📦',
              category: 'study',
              inBag: false,
              required: true,
              lastKnownLocation: 'Study Desk',
              roomZone: 'Bedroom',
              distanceMeters: 3.1,
              signalStrength: 70,
              bleTagId: `BLE-BS-${String(updated.length + 1).padStart(2, '0')}`,
              lastSeenMinutesAgo: 5,
              angleDeg: Math.floor(Math.random() * 360),
            });
          }
        });
      });

      return updated;
    });

    showNotice(`Synced ${requiredNames.size} required items for ${dayData.label}!`);
  };

  const handleSelectDay = (day: DayKey) => {
    playClickChirp(muted);
    setSelectedDay(day);
    syncItemsForDay(day, schedule);
  };

  const handleAddClass = (
    day: DayKey,
    subject: string,
    time: string,
    room: string,
    itemNames: string[]
  ) => {
    playClickChirp(muted);
    const updatedSchedule = schedule.map((d) => {
      if (d.day !== day) return d;
      return {
        ...d,
        classes: [
          ...d.classes,
          {
            id: `cls-${Date.now()}`,
            subject,
            time,
            room,
            requiredItemNames: itemNames,
          },
        ],
      };
    });
    setSchedule(updatedSchedule);
    syncItemsForDay(day, updatedSchedule);
  };

  const handleResetDemo = () => {
    playClickChirp(muted);
    setItems(DEFAULT_ITEMS);
    setSchedule(DEFAULT_TIMETABLE);
    const today = getTodayDayKey();
    setSelectedDay(today);
    setScanPhase('idle');
    setLastScanTime(null);
    showNotice('Reset BagSense to default gadget demo state.');
  };

  const handleClearHistory = () => {
    playClickChirp(muted);
    setScanHistory([]);
    showNotice('Cleared scan history.');
  };

  const navTabs: { id: GadgetTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'scanner',
      label: 'Bag Scanner',
      icon: <ScanLine className="h-4 w-4" />,
      badge: missingCount > 0 ? missingCount : undefined,
    },
    {
      id: 'radar',
      label: 'Find My Item',
      icon: <Radar className="h-4 w-4" />,
    },
    {
      id: 'checklist',
      label: 'Checklist',
      icon: <ListChecks className="h-4 w-4" />,
      badge: items.length,
    },
    {
      id: 'timetable',
      label: 'Timetable',
      icon: <CalendarDays className="h-4 w-4" />,
    },
    {
      id: 'history',
      label: 'History',
      icon: <History className="h-4 w-4" />,
      badge: scanHistory.length > 0 ? scanHistory.length : undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 text-slate-900">
      {/* Subtle Ambient Background Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-cyan-200/30 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6 lg:py-7">
        {/* Top Gadget Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-sky-200/80 bg-white/80 px-5 py-3.5 shadow-[0_10px_30px_rgba(14,165,233,0.08)] backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-xl text-white shadow-md shadow-sky-500/25">
              🕊️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                  BagSense
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-sky-700 uppercase">
                  <Sparkles className="h-3 w-3" />
                  Forgetting Bird OS
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Futuristic Smart Backpack Assistant • Simulated BLE &amp; 4D-Pocket Telemetry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              title={muted ? 'Unmute gadget sounds' : 'Mute gadget sounds'}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-sky-50"
            >
              {muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-sky-500" />}
              <span className="hidden sm:inline">{muted ? 'Muted' : 'Sound On'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset to default demo items"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-sky-50"
            >
              <RotateCcw className="h-4 w-4 text-sky-500" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          </div>
        </header>

        {/* Live Gadget Toast Notification */}
        {gadgetNotice && (
          <div className="flex items-center gap-2 self-center rounded-full border border-sky-200 bg-white/95 px-4 py-2 text-xs font-semibold text-sky-800 shadow-lg backdrop-blur-md">
            <BellRing className="h-3.5 w-3.5 animate-bounce text-sky-500" />
            <span>{gadgetNotice}</span>
          </div>
        )}

        {/* Ready-to-Go Status Banner */}
        <ReadyStatusBanner
          completionPercent={completionPercent}
          packedRequiredCount={packedRequiredCount}
          totalRequiredCount={requiredItems.length}
          activeDayLabel={activeDayObj.label}
        />

        {/* Main Gadget Workspace: 3D Backpack Centerpiece + Interactive Control Console */}
        <main className="grid items-start gap-6 lg:grid-cols-[390px_1fr]">
          {/* Left / Centerpiece: Interactive 3D Backpack */}
          <div className="lg:sticky lg:top-6">
            <Backpack3D
              scanPhase={scanPhase}
              completionPercent={completionPercent}
              missingCount={missingCount}
              totalRequired={requiredItems.length}
              onScanClick={handleRunScan}
              onBackpackTap={() => playClickChirp(muted)}
            />
          </div>

          {/* Right: Futuristic Gadget Control Console */}
          <section className="rounded-3xl border border-sky-200/80 bg-white/85 p-4 shadow-[0_20px_50px_rgba(14,165,233,0.09)] backdrop-blur-xl sm:p-5">
            {/* Console Navigation Tabs */}
            <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-sky-50/90 p-1.5 sm:grid-cols-5">
              {navTabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playClickChirp(muted);
                      setActiveTab(tab.id);
                    }}
                    className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                      active
                        ? 'bg-white text-sky-600 shadow-sm'
                        : 'text-slate-600 hover:bg-white/60 hover:text-sky-600'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                          tab.id === 'scanner' && missingCount > 0
                            ? 'bg-rose-100 text-rose-600'
                            : 'bg-sky-100 text-sky-700'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Panel */}
            {activeTab === 'scanner' && (
              <SmartScannerPanel
                items={items}
                scanPhase={scanPhase}
                scanProgress={scanProgress}
                lastScanTime={lastScanTime}
                onToggleInBag={handleToggleInBag}
                onLocateItem={handleLocateItem}
                onRunScan={handleRunScan}
              />
            )}

            {activeTab === 'radar' && (
              <FindMyItemPanel
                items={items}
                selectedItemId={selectedRadarItemId}
                ringingItemId={ringingItemId}
                onSelectItem={(id) => {
                  playClickChirp(muted);
                  setSelectedRadarItemId(id);
                }}
                onRingTag={handleRingTag}
                onMarkPacked={handleMarkPacked}
              />
            )}

            {activeTab === 'checklist' && (
              <DailyChecklistPanel
                items={items}
                onAddItem={handleAddItem}
                onRemoveItem={handleRemoveItem}
                onToggleRequired={handleToggleRequired}
                onToggleInBag={handleToggleInBag}
                onUpdateItem={handleUpdateItem}
              />
            )}

            {activeTab === 'timetable' && (
              <SmartTimetablePanel
                schedule={schedule}
                selectedDay={selectedDay}
                items={items}
                onSelectDay={handleSelectDay}
                onAddClass={handleAddClass}
              />
            )}

            {activeTab === 'history' && (
              <ScanHistoryPanel history={scanHistory} onClearHistory={handleClearHistory} />
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
