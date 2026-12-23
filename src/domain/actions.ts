import { diffDays } from './date';
import type { AppData, CareItem, CareRecord } from './types';

export type Update = (fn: (d: AppData) => AppData) => void;

export function upsertRecord(d: AppData, r: CareRecord): AppData {
  const exists = d.records.some((x) => x.id === r.id);
  const records = exists ? d.records.map((x) => (x.id === r.id ? r : x)) : [...d.records, r];
  // 기록일 이후 2주 이내(또는 이전)의 예약은 이번 시술로 소화된 것으로 보고 해제
  const items = d.items.map((i) =>
    i.id === r.itemId && i.bookedOn && diffDays(r.date, i.bookedOn) <= 14 ? { ...i, bookedOn: undefined, bookedNote: undefined } : i,
  );
  return { ...d, records, items };
}

export function deleteRecord(d: AppData, id: string): AppData {
  return { ...d, records: d.records.filter((r) => r.id !== id) };
}

export function upsertItem(d: AppData, item: CareItem): AppData {
  const exists = d.items.some((x) => x.id === item.id);
  return { ...d, items: exists ? d.items.map((x) => (x.id === item.id ? item : x)) : [...d.items, item] };
}

export function deleteItem(d: AppData, id: string): AppData {
  return { ...d, items: d.items.filter((i) => i.id !== id), records: d.records.filter((r) => r.itemId !== id) };
}

export function setBooking(d: AppData, itemId: string, bookedOn?: string, bookedNote?: string): AppData {
  return { ...d, items: d.items.map((i) => (i.id === itemId ? { ...i, bookedOn, bookedNote } : i)) };
}
