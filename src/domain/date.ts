import type { Interval } from './types';

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, '0');

export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function toKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayKey(): string {
  return toKey(new Date());
}

function utc(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUtc(t: number): string {
  const d = new Date(t);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function isDateKey(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(utc(s));
}

export function addDays(key: string, n: number): string {
  return fromUtc(utc(key) + n * DAY);
}

/** to - from (일) */
export function diffDays(from: string, to: string): number {
  return Math.round((utc(to) - utc(from)) / DAY);
}

export function weekday(key: string): number {
  return new Date(utc(key)).getUTCDay();
}

/** 월 더하기. 말일 넘침은 그 달 말일로 맞춤 (1/31 + 1개월 = 2/28) */
export function addMonths(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12);
  const nm = total - ny * 12;
  const last = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
  return `${ny}-${pad(nm + 1)}-${pad(Math.min(d, last))}`;
}

export function addInterval(key: string, iv: Interval): string {
  switch (iv.unit) {
    case 'day':
      return addDays(key, iv.n);
    case 'week':
      return addDays(key, iv.n * 7);
    case 'month':
      return addMonths(key, iv.n);
  }
}

const UNIT_LABEL = { day: '일', week: '주', month: '개월' } as const;

export function formatInterval(iv: Interval): string {
  return `${iv.n}${UNIT_LABEL[iv.unit]}`;
}

export function formatRange(min: Interval, max: Interval): string {
  if (min.unit === max.unit) {
    return min.n === max.n ? formatInterval(min) : `${min.n}~${max.n}${UNIT_LABEL[max.unit]}`;
  }
  return `${formatInterval(min)}~${formatInterval(max)}`;
}

/** 2026.12.23 (수) */
export function formatDate(key: string): string {
  const [y, m, d] = key.split('-');
  return `${y}.${m}.${d} (${WEEKDAYS[weekday(key)]})`;
}

/** 12.23 — 기준 연도(ref)와 다르면 '27.2.26 처럼 연도 표시 */
export function formatShort(key: string, ref?: string): string {
  const [y, m, d] = key.split('-');
  const md = `${Number(m)}.${Number(d)}`;
  return ref && ref.slice(0, 4) !== y ? `'${y.slice(2)}.${md}` : md;
}

/** 해당 월 달력 칸: 앞쪽 빈칸은 null */
export function monthGrid(year: number, month0: number): (string | null)[] {
  const first = `${year}-${pad(month0 + 1)}-01`;
  const days = new Date(Date.UTC(year, month0 + 1, 0)).getUTCDate();
  const cells: (string | null)[] = Array(weekday(first)).fill(null);
  for (let i = 0; i < days; i++) cells.push(addDays(first, i));
  while (cells.length % 7) cells.push(null);
  return cells;
}
