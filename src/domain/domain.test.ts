import { describe, expect, it } from 'vitest';
import { addInterval, addMonths, diffDays, monthGrid } from './date';
import { buildIcs } from './ics';
import { computeStatus, describeTiming, reminderMessage } from './status';
import type { CareItem, CareRecord } from './types';
import { groupOf } from './presets';
import { parseAppData } from './validate';
import { createSampleData } from './sample';

const item = (over: Partial<CareItem> = {}): CareItem => ({
  id: 'a', name: '턱보톡스', group: 'procedure', category: 'botox', min: { n: 3, unit: 'month' }, max: { n: 6, unit: 'month' }, color: '#000', archived: false, ...over,
});
const rec = (date: string, itemId = 'a'): CareRecord => ({ id: date, itemId, date });

describe('date', () => {
  it('월 더하기는 말일을 맞춘다', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-11-15', 3)).toBe('2027-02-15');
    expect(addMonths('2026-03-10', -3)).toBe('2025-12-10');
  });
  it('주/일 간격', () => {
    expect(addInterval('2026-12-23', { n: 4, unit: 'week' })).toBe('2027-01-20');
    expect(diffDays('2026-12-23', '2027-01-01')).toBe(9);
  });
  it('달력 칸 수는 7의 배수', () => {
    const g = monthGrid(2026, 11);
    expect(g.length % 7).toBe(0);
    expect(g.filter(Boolean)).toHaveLength(31);
    expect(g[2]).toBe('2026-12-01'); // 2026-12-01은 화요일
  });
});

describe('status', () => {
  it('기록이 없으면 new', () => {
    expect(computeStatus(item(), [], '2026-12-23', 7).state).toBe('new');
  });
  it('마지막 기록 기준으로 권장 기간을 계산한다', () => {
    const s = computeStatus(item(), [rec('2026-01-10'), rec('2026-09-01')], '2026-10-01', 7);
    expect(s.windowStart).toBe('2026-12-01');
    expect(s.windowEnd).toBe('2027-03-01');
    expect(s.state).toBe('waiting');
    expect(s.dday).toBe(61);
  });
  it('여유 → 곧 → 받을 시기 → 지남', () => {
    const r = [rec('2026-09-01')];
    expect(computeStatus(item(), r, '2026-11-25', 7).state).toBe('soon');
    expect(computeStatus(item(), r, '2026-12-01', 7).state).toBe('due');
    expect(computeStatus(item(), r, '2027-03-01', 7).state).toBe('due');
    const over = computeStatus(item(), r, '2027-03-11', 7);
    expect(over.state).toBe('overdue');
    expect(describeTiming(over)).toBe('권장 기간 10일 지남');
  });
  it('예약이 있으면 scheduled, 지난 예약은 무시', () => {
    const r = [rec('2026-09-01')];
    expect(computeStatus(item({ bookedOn: '2026-12-30' }), r, '2026-12-23', 7)).toMatchObject({ state: 'scheduled', dday: 7 });
    expect(computeStatus(item({ bookedOn: '2026-12-20' }), r, '2026-12-23', 7).state).toBe('due');
  });
  it('코스 완료 후 유지 주기', () => {
    const it2 = item({ min: { n: 2, unit: 'week' }, max: { n: 4, unit: 'week' }, targetSessions: 3 });
    const r = [rec('2026-01-01'), rec('2026-01-15'), rec('2026-02-01')];
    expect(computeStatus(it2, r, '2026-03-01', 7).state).toBe('complete');
    const withMaint = computeStatus({ ...it2, maintenance: { n: 6, unit: 'month' } }, r, '2026-03-01', 7);
    expect(withMaint.windowStart).toBe('2026-08-01');
    expect(withMaint.courseComplete).toBe(true);
  });
  it('알림 메시지는 확인이 필요한 항목만 포함', () => {
    const a = computeStatus(item(), [rec('2026-09-01')], '2026-12-05', 7);
    const b = computeStatus(item({ id: 'b', name: '울쎄라' }), [rec('2026-11-01', 'b')], '2026-12-05', 7);
    const msg = reminderMessage([a, b], 7);
    expect(msg?.title).toContain('1건');
    expect(msg?.body).toContain('턱보톡스');
    expect(msg?.body).not.toContain('울쎄라');
  });
});

describe('ics', () => {
  it('종일 일정과 알람을 만든다', () => {
    const ics = buildIcs([{ uid: 'x', date: '2026-12-31', title: '턱보톡스, 예약' }], new Date('2026-12-23T00:00:00Z'));
    expect(ics).toContain('DTSTART;VALUE=DATE:20261231');
    expect(ics).toContain('DTEND;VALUE=DATE:20270101');
    expect(ics).toContain('SUMMARY:턱보톡스\\, 예약');
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(2);
  });
});

describe('group', () => {
  it('세부 분류로 시술/미용을 추정한다', () => {
    expect(groupOf('botox')).toBe('procedure');
    expect(groupOf('nail')).toBe('beauty');
    expect(groupOf('other')).toBe('procedure');
  });
  it('group이 없는 이전 데이터는 불러올 때 채워진다', () => {
    const old = { version: 1, items: [{ id: 'x', name: '턱보톡스', category: 'botox', min: { n: 3, unit: 'month' }, max: { n: 6, unit: 'month' }, color: '#c8735a' }], records: [], settings: {} };
    const d = parseAppData(old);
    expect(d.items[0].group).toBe('procedure');
    expect(d.items[0].archived).toBe(false);
  });
  it('예시 데이터는 검증을 통과하고 시술·미용을 모두 포함한다', () => {
    const d = parseAppData(JSON.parse(JSON.stringify(createSampleData('2026-12-23'))));
    expect(new Set(d.items.map((i) => i.group))).toEqual(new Set(['procedure', 'beauty']));
    expect(d.records).toHaveLength(10);
  });
});
