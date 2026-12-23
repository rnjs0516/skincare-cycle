import { isDateKey } from './date';
import { COLORS, groupOf } from './presets';
import { DEFAULT_SETTINGS } from './sample';

// 디자인 변경 전(밝은 테마) 색상 → 새 팔레트로 이전
const LEGACY_MAP: Record<string, string> = { '#c8735a': COLORS[4], '#7b8fc4': COLORS[1], '#5e8c6a': COLORS[6], '#b07cc6': COLORS[2], '#d1a33f': COLORS[5], '#4f9ea8': COLORS[0], '#c4627e': COLORS[3], '#8a7f7a': COLORS[7] };
import type { AppData, CareItem, CareRecord, Interval } from './types';

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const isInterval = (x: unknown): x is Interval =>
  isObj(x) && typeof x.n === 'number' && x.n > 0 && ['day', 'week', 'month'].includes(x.unit as string);

/** 저장소/백업 파일에서 읽은 값을 검증. 형식이 맞지 않으면 예외 */
export function parseAppData(raw: unknown): AppData {
  if (!isObj(raw) || raw.version !== 1 || !Array.isArray(raw.items) || !Array.isArray(raw.records)) {
    throw new Error('지원하지 않는 데이터 형식입니다.');
  }
  const items = raw.items.filter(
    (i): i is CareItem => isObj(i) && typeof i.id === 'string' && typeof i.name === 'string' && isInterval(i.min) && isInterval(i.max),
  );
  const ids = new Set(items.map((i) => i.id));
  const records = raw.records.filter(
    (r): r is CareRecord => isObj(r) && typeof r.id === 'string' && ids.has(r.itemId as string) && isDateKey(r.date),
  );
  const s = isObj(raw.settings) ? raw.settings : {};
  return {
    version: 1,
    items: items.map((i) => ({
      ...i,
      group: i.group === 'procedure' || i.group === 'beauty' ? i.group : groupOf(i.category),
      archived: !!i.archived, color: LEGACY_MAP[i.color] ?? (typeof i.color === 'string' ? i.color : COLORS[0]) })),
    records,
    settings: {
      remindDaysBefore: typeof s.remindDaysBefore === 'number' ? s.remindDaysBefore : DEFAULT_SETTINGS.remindDaysBefore,
      notifications: typeof s.notifications === 'boolean' ? s.notifications : DEFAULT_SETTINGS.notifications,
    },
  };
}
