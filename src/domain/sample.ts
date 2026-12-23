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
      { id: 'ulthera', group: 'procedure', name: '울쎄라', category: 'lifting', min: { n: 6, unit: 'month' }, max: { n: 12, unit: 'month' }, color: COLORS[0], archived: false, memo: '300샷 기준' },
      { id: 'jaw', group: 'procedure', name: '턱보톡스', category: 'botox', min: { n: 3, unit: 'month' }, max: { n: 6, unit: 'month' }, color: COLORS[1], archived: false },
      { id: 'salivary', group: 'procedure', name: '침샘보톡스', category: 'botox', min: { n: 3, unit: 'month' }, max: { n: 6, unit: 'month' }, color: COLORS[3], archived: false },
      { id: 'hair-arm', group: 'procedure', name: '레이저제모 · 겨드랑이', category: 'laser', min: { n: 4, unit: 'week' }, max: { n: 6, unit: 'week' }, targetSessions: 5, color: COLORS[2], archived: false },
      { id: 'cut', group: 'beauty', name: '커트', category: 'hair', min: { n: 4, unit: 'week' }, max: { n: 8, unit: 'week' }, color: COLORS[5], archived: false, memo: '레이어드컷' },
      { id: 'nail', group: 'beauty', name: '젤네일', category: 'nail', min: { n: 3, unit: 'week' }, max: { n: 4, unit: 'week' }, color: COLORS[4], archived: false },
    ],
    records: [
      { id: 's1', itemId: 'ulthera', date: ago(300), clinic: '예시 피부과', cost: 900000 },
      { id: 's2', itemId: 'jaw', date: ago(220), clinic: '예시 피부과', cost: 50000 },
      { id: 's3', itemId: 'jaw', date: ago(100), clinic: '예시 피부과', cost: 50000 },
      { id: 's4', itemId: 'salivary', date: ago(40), clinic: '예시 피부과', cost: 100000 },
      { id: 's5', itemId: 'hair-arm', date: ago(120), cost: 30000 },
      { id: 's6', itemId: 'hair-arm', date: ago(85), cost: 30000 },
      { id: 's7', itemId: 'hair-arm', date: ago(50), cost: 30000, memo: '3회차' },
      { id: 's8', itemId: 'cut', date: ago(80), clinic: '예시 헤어살롱', cost: 25000 },
      { id: 's9', itemId: 'cut', date: ago(35), clinic: '예시 헤어살롱', cost: 25000 },
      { id: 's10', itemId: 'nail', date: ago(18), clinic: '예시 네일샵', cost: 60000, memo: '자석젤' },
    ],
  };
}
