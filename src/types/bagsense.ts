export type ItemCategory = 'tech' | 'study' | 'daily' | 'sport';

export interface EssentialItem {
  id: string;
  name: string;
  emoji: string;
  category: ItemCategory;
  inBag: boolean;
  required: boolean;
  lastKnownLocation: string;
  roomZone: string;
  distanceMeters: number;
  signalStrength: number; // 0 - 100 simulated RSSI percentage
  bleTagId: string;
  lastSeenMinutesAgo: number;
  angleDeg: number; // Simulated radar angle
}

export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface ClassSlot {
  id: string;
  time: string;
  subject: string;
  room: string;
  requiredItemNames: string[];
}

export interface DaySchedule {
  day: DayKey;
  label: string;
  theme: string;
  classes: ClassSlot[];
}

export type ScanPhase = 'idle' | 'scanning' | 'complete';

export type GadgetTab = 'scanner' | 'radar' | 'checklist' | 'timetable' | 'history';

export interface ScanHistoryItemSummary {
  id: string;
  name: string;
  emoji: string;
}

export interface ScanHistoryEntry {
  id: string;
  date: string;
  time: string;
  timestamp: number;
  dayLabel: string;
  detectedItems: ScanHistoryItemSummary[];
  missingItems: ScanHistoryItemSummary[];
  completionPercent: number;
}
