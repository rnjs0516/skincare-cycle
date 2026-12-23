import { addDays } from './date';
import { COLORS } from './presets';
import type { AppData } from './types';

export const DEFAULT_SETTINGS = { remindDaysBefore: 7, notifications: true };

export function createEmptyData(): AppData {
  return { version: 1, items: [], records: [], settings: { ...DEFAULT_SETTINGS } };
}

/** 첫 실행 시 보여줄 예시 데이터 (오늘 기준 상대 날짜) */
export function createSampleData(today: string): AppData {
  const ago = (n: number) => addDays(today, -n);
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    items: [
      { id: 'ulthera', name: '울쎄라', category: 'lifting', min: { n: 6, unit: 'month' }, max: { n: 12, unit: 'month' }, color: COLORS[0], archived: false, memo: '300샷 기준' },
      { id: 'jaw', name: '턱보톡스', category: 'botox', min: { n: 3, unit: 'month' }, max: { n: 6, unit: 'month' }, color: COLORS[1], archived: false },
      { id: 'salivary', name: '침샘보톡스', category: 'botox', min: { n: 3, unit: 'month' }, max: { n: 6, unit: 'month' }, color: COLORS[3], archived: false },
      { id: 'hair-arm', name: '레이저제모 · 겨드랑이', category: 'laser', min: { n: 4, unit: 'week' }, max: { n: 6, unit: 'week' }, targetSessions: 5, color: COLORS[2], archived: false },
    ],
    records: [
      { id: 's1', itemId: 'ulthera', date: ago(300), clinic: '예시 피부과', cost: 900000 },
      { id: 's2', itemId: 'jaw', date: ago(220), clinic: '예시 피부과', cost: 50000 },
      { id: 's3', itemId: 'jaw', date: ago(100), clinic: '예시 피부과', cost: 50000 },
      { id: 's4', itemId: 'salivary', date: ago(40), clinic: '예시 피부과', cost: 100000 },
      { id: 's5', itemId: 'hair-arm', date: ago(120), cost: 30000 },
      { id: 's6', itemId: 'hair-arm', date: ago(85), cost: 30000 },
      { id: 's7', itemId: 'hair-arm', date: ago(50), cost: 30000, memo: '3회차' },
    ],
  };
}
