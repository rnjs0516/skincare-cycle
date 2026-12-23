import { addInterval, diffDays } from './date';
import type { AppData, CareItem, CareRecord } from './types';

export type State =
  | 'overdue' // 권장 기간이 지남
  | 'due' // 지금이 권장 기간
  | 'soon' // 권장 기간이 곧 시작
  | 'scheduled' // 예약됨
  | 'waiting' // 아직 여유 있음
  | 'new' // 기록 없음
  | 'complete'; // 코스 완료 (유지 주기 없음)

export const STATE_LABELS: Record<State, string> = {
  overdue: '권장 기간 지남',
  due: '받을 시기',
  soon: '곧 받을 시기',
  scheduled: '예약됨',
  waiting: '여유',
  new: '기록 없음',
  complete: '코스 완료',
};

const STATE_ORDER: Record<State, number> = { overdue: 0, due: 1, soon: 2, scheduled: 3, waiting: 4, new: 5, complete: 6 };

export interface ItemStatus {
  item: CareItem;
  /** 날짜 오름차순 */
  records: CareRecord[];
  last?: CareRecord;
  sessions: number;
  courseComplete: boolean;
  /** 다음 권장 기간 */
  windowStart?: string;
  windowEnd?: string;
  /** 유효한(오늘 이후) 예약일 */
  booked?: string;
  state: State;
  /** 오늘 기준 다음 목표일(예약일 또는 권장 시작일)까지 남은 일수 */
  dday?: number;
}

export function computeStatus(item: CareItem, allRecords: CareRecord[], today: string, remindDaysBefore: number): ItemStatus {
  const records = allRecords.filter((r) => r.itemId === item.id).sort((a, b) => a.date.localeCompare(b.date));
  const last = records.at(-1);
  const sessions = records.length;
  const courseComplete = !!item.targetSessions && sessions >= item.targetSessions;

  let windowStart: string | undefined;
  let windowEnd: string | undefined;
  if (last) {
    if (!courseComplete) {
      windowStart = addInterval(last.date, item.min);
      windowEnd = addInterval(last.date, item.max);
    } else if (item.maintenance) {
      windowStart = windowEnd = addInterval(last.date, item.maintenance);
    }
  }

  // 지난 예약, 혹은 마지막 기록 이전 예약은 이미 소화된 것으로 본다
  const booked = item.bookedOn && item.bookedOn >= today && (!last || item.bookedOn > last.date) ? item.bookedOn : undefined;

  let state: State;
  let focus: string | undefined;
  if (booked) {
    state = 'scheduled';
    focus = booked;
  } else if (!last) {
    state = 'new';
  } else if (!windowStart || !windowEnd) {
    state = 'complete';
  } else {
    focus = windowStart;
    const toStart = diffDays(today, windowStart);
    const toEnd = diffDays(today, windowEnd);
    if (toEnd < 0) state = 'overdue';
    else if (toStart <= 0) state = 'due';
    else if (toStart <= remindDaysBefore) state = 'soon';
    else state = 'waiting';
  }

  return {
    item,
    records,
    last,
    sessions,
    courseComplete,
    windowStart,
    windowEnd,
    booked,
    state,
    dday: focus ? diffDays(today, focus) : undefined,
  };
}

export function computeAll(data: AppData, today: string, includeArchived = false): ItemStatus[] {
  return data.items
    .filter((i) => includeArchived || !i.archived)
    .map((i) => computeStatus(i, data.records, today, data.settings.remindDaysBefore))
    .sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state] || (a.dday ?? 1e9) - (b.dday ?? 1e9));
}

/** 알림을 띄울 대상: 기간 도래/지남, 혹은 예약이 가까운 항목 */
export function needsAttention(s: ItemStatus, remindDaysBefore: number): boolean {
  if (s.state === 'overdue' || s.state === 'due' || s.state === 'soon') return true;
  return s.state === 'scheduled' && (s.dday ?? 1e9) <= remindDaysBefore;
}

export function reminderMessage(statuses: ItemStatus[], remindDaysBefore: number): { title: string; body: string } | null {
  const targets = statuses.filter((s) => needsAttention(s, remindDaysBefore));
  if (!targets.length) return null;
  const lines = targets.map((s) => `• ${s.item.name}: ${describeTiming(s)}`);
  return { title: `뷰티 일정 확인 (${targets.length}건)`, body: lines.join('\n') };
}

/** 사람이 읽는 시점 설명 */
export function describeTiming(s: ItemStatus): string {
  const d = s.dday ?? 0;
  switch (s.state) {
    case 'scheduled':
      return d === 0 ? '오늘 예약' : `예약 D-${d}`;
    case 'overdue':
      return `권장 기간 ${overdueDays(s)}일 지남`;
    case 'due':
      return d === 0 ? '오늘부터 권장 기간' : '지금 받을 시기';
    case 'soon':
    case 'waiting':
      return `D-${d}`;
    case 'new':
      return '첫 기록을 남겨주세요';
    case 'complete':
      return '코스 완료';
  }
}

function overdueDays(s: ItemStatus): number {
  // dday는 windowStart 기준이므로 windowEnd 기준으로 다시 계산
  const span = diffDays(s.windowStart!, s.windowEnd!);
  return -(s.dday ?? 0) - span;
}
