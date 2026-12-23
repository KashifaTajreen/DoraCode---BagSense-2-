import React, { useState } from 'react';
import { Calendar, Sparkles, Clock, MapPin, Plus, CheckCircle2, AlertCircle } from 'lucide-react';
import type { DayKey, DaySchedule, EssentialItem } from '../types/bagsense';

interface SmartTimetablePanelProps {
  schedule: DaySchedule[];
  selectedDay: DayKey;
  items: EssentialItem[];
  onSelectDay: (day: DayKey) => void;
  onAddClass: (day: DayKey, subject: string, time: string, room: string, itemNames: string[]) => void;
}

export const SmartTimetablePanel: React.FC<SmartTimetablePanelProps> = ({
  schedule,
  selectedDay,
  items,
  onSelectDay,
  onAddClass,
}) => {
  const activeDay = schedule.find((d) => d.day === selectedDay) ?? schedule[0];
  const [showAddForm, setShowAddForm] = useState(false);
  const [subject, setSubject] = useState('');
  const [time, setTime] = useState('02:00 PM');
  const [room, setRoom] = useState('Room 101');
  const [selectedGear, setSelectedGear] = useState<string[]>([]);

  const toggleGear = (name: string) => {
    setSelectedGear((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    onAddClass(
      selectedDay,
      subject.trim(),
      time.trim() || '02:00 PM',
      room.trim() || 'Campus',
      selectedGear.length > 0 ? selectedGear : ['Smart Notebook']
    );
    setSubject('');
    setSelectedGear([]);
    setShowAddForm(false);
  };

  const requiredNamesForDay = Array.from(
    new Set(activeDay.classes.flatMap((c) => c.requiredItemNames))
  );

  return (
    <div className="space-y-4">
      {/* Day Selector Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-100 bg-sky-50/70 p-3">
        <div className="flex items-center gap-2 text-xs font-bold text-sky-900">
          <Calendar className="h-4 w-4 text-sky-500" />
          <span>Select Day to Auto-Sync Required Gear</span>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((s) => !s)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-xs font-bold text-sky-600 shadow-2xs transition hover:bg-sky-100"
        >
          <Plus className="h-3.5 w-3.5" />
          {showAddForm ? 'Close' : 'Add Class'}
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {schedule.map((dayObj) => {
          const isSelected = dayObj.day === selectedDay;
          return (
            <button
              key={dayObj.day}
              type="button"
              onClick={() => onSelectDay(dayObj.day)}
              className={`cursor-pointer rounded-2xl py-2 text-center text-xs font-bold transition ${
                isSelected
                  ? 'bg-gradient-to-b from-sky-500 to-blue-500 text-white shadow-md shadow-sky-500/25'
                  : 'border border-sky-100 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50'
              }`}
            >
              {dayObj.day}
            </button>
          );
        })}
      </div>

      {/* Add Class Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddClass}
          className="space-y-2.5 rounded-2xl border border-sky-200 bg-white p-3.5 shadow-xs"
        >
          <div className="grid gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Class / Activity name"
              className="rounded-xl border border-sky-200 px-3 py-1.5 text-xs font-medium focus:border-sky-400 focus:outline-none"
            />
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="Time (e.g. 02:00 PM)"
              className="rounded-xl border border-sky-200 px-3 py-1.5 text-xs font-medium focus:border-sky-400 focus:outline-none"
            />
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="Room / Location"
              className="rounded-xl border border-sky-200 px-3 py-1.5 text-xs font-medium focus:border-sky-400 focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-slate-500">
              Select required items for this class:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {items.map((item) => {
                const picked = selectedGear.includes(item.name);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleGear(item.name)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      picked
                        ? 'bg-sky-500 text-white'
                        : 'bg-sky-50 text-slate-600 hover:bg-sky-100'
                    }`}
                  >
                    {item.emoji} {item.name}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="submit"
            className="w-full cursor-pointer rounded-xl bg-sky-500 py-2 text-xs font-bold text-white transition hover:bg-sky-600"
          >
            Save Class & Sync Loadout
          </button>
        </form>
      )}

      {/* Active Day Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200/70 bg-gradient-to-r from-sky-50 to-white px-4 py-3">
        <div>
          <p className="text-sm font-bold text-slate-800">
            {activeDay.label} • <span className="text-sky-600">{activeDay.theme}</span>
          </p>
          <p className="text-xs text-slate-500">
            Auto-generated {requiredNamesForDay.length} required items for {activeDay.classes.length}{' '}
            scheduled {activeDay.classes.length === 1 ? 'session' : 'sessions'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-700">
          <Sparkles className="h-3.5 w-3.5" />
          Auto-Synced
        </span>
      </div>

      {/* Class Cards */}
      <div className="space-y-2.5">
        {activeDay.classes.map((slot) => (
          <div
            key={slot.id}
            className="rounded-2xl border border-sky-100 bg-white/90 p-3.5 shadow-2xs transition hover:border-sky-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-800">{slot.subject}</h4>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-sky-500" />
                  {slot.time}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-cyan-500" />
                  {slot.room}
                </span>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {slot.requiredItemNames.map((reqName) => {
                const matched = items.find((i) => i.name === reqName);
                const inBag = matched?.inBag ?? false;
                return (
                  <span
                    key={reqName}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      inBag
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                    }`}
                  >
                    {inBag ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <AlertCircle className="h-3 w-3 text-rose-500" />
                    )}
                    <span>{matched?.emoji ?? '📦'}</span>
                    <span>{reqName}</span>
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
