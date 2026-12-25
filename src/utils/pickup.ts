import type { PickupSettings } from '../types/phase2';

export const DEFAULT_PICKUP_SETTINGS: PickupSettings = {
  openTime: '08:00',
  closeTime: '22:30',
  slotIntervalMinutes: 30,
  prepTimeMinutes: 60,
  blockedDates: [],
};

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return -1;
  return h * 60 + m;
}

function fromMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Returns current date (YYYY-MM-DD) and minutes-since-midnight in Asia/Kolkata (IST).
 */
export function getNowIST(now = new Date()): { dateStr: string; minutes: number } {
  const istMs = now.getTime() + 330 * 60 * 1000;
  const d = new Date(istMs);
  const dateStr = d.toISOString().slice(0, 10);
  const minutes = d.getUTCHours() * 60 + d.getUTCMinutes();
  return { dateStr, minutes };
}

export function formatTime12h(hhmm: string): string {
  const total = toMinutes(hhmm);
  if (total < 0) return hhmm;
  const h24 = Math.floor(total / 60);
  const m = total % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Computes available pickup time slots for a given YYYY-MM-DD date.
 */
export function getAvailablePickupSlots(
  dateStr: string,
  settings: PickupSettings,
  now = new Date()
): string[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return [];
  if (settings.blockedDates.includes(dateStr)) return [];

  const ist = getNowIST(now);
  if (dateStr < ist.dateStr) return [];

  const openMins = toMinutes(settings.openTime);
  const closeMins = toMinutes(settings.closeTime);
  const interval = Math.max(15, Math.min(120, settings.slotIntervalMinutes || 30));
  if (openMins < 0 || closeMins <= openMins) return [];

  const minAllowedToday =
    dateStr === ist.dateStr ? ist.minutes + Math.max(0, settings.prepTimeMinutes) : 0;

  const slots: string[] = [];
  for (let t = openMins; t <= closeMins; t += interval) {
    if (t >= minAllowedToday) {
      slots.push(fromMinutes(t));
    }
  }
  return slots;
}

export function isPickupSlotValid(
  dateStr: string,
  timeStr: string,
  settings: PickupSettings,
  now = new Date()
): boolean {
  const slots = getAvailablePickupSlots(dateStr, settings, now);
  return slots.includes(timeStr);
}
