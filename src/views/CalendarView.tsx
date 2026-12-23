import { useMemo, useState } from 'react';
import { WEEKDAYS, formatDate, monthGrid } from '../domain/date';
import { computeAll, type ItemStatus } from '../domain/status';
import type { CareItem } from '../domain/types';
import { GroupTabs, inGroup } from '../components/GroupTabs';
import type { ViewProps } from './types';
import { useCareActions } from './useCareActions';
import { IconChevron, IconChevronLeft } from '../components/Icons';

type Mark = { kind: 'done' | 'booked' | 'window'; item: CareItem; status?: ItemStatus; label: string };

export function CalendarView({ data, update, today, group, setGroup }: ViewProps) {
  const [ym, setYm] = useState(() => ({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 }));
  const [selected, setSelected] = useState(today);
  const actions = useCareActions(data, update, today);

  const marks = useMemo(() => {
    const map = new Map<string, Mark[]>();
    const add = (k: string, m: Mark) => map.set(k, [...(map.get(k) ?? []), m]);
    const items = new Map(data.items.filter((i) => inGroup(i, group)).map((i) => [i.id, i]));
    for (const r of data.records) {
      const item = items.get(r.itemId);
      if (item) add(r.date, { kind: 'done', item, label: '받음' });
    }
    for (const s of computeAll(data, today).filter((x) => inGroup(x.item, group))) {
      if (s.booked) add(s.booked, { kind: 'booked', item: s.item, status: s, label: '예약' });
      else if (s.windowStart) add(s.windowStart, { kind: 'window', item: s.item, status: s, label: '권장 시작' });
    }
    return map;
  }, [data, today, group]);

  const cells = monthGrid(ym.y, ym.m);
  const move = (n: number) => setYm(({ y, m }) => {
    const t = y * 12 + m + n;
    return { y: Math.floor(t / 12), m: t % 12 };
  });
  const dayMarks = marks.get(selected) ?? [];
  const recordTarget = data.items.find((i) => !i.archived && inGroup(i, group)) ?? data.items.find((i) => !i.archived);

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">캘린더</p>
          <h1>{ym.y}년 {ym.m + 1}월</h1>
        </div>
        <GroupTabs value={group} onChange={setGroup} />
        <div className="date-nav">
          <button className="icon-btn" onClick={() => move(-1)} aria-label="이전 달"><IconChevronLeft width={18} height={18} /></button>
          <button className="btn ghost" onClick={() => { setYm({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 }); setSelected(today); }}>오늘</button>
          <button className="icon-btn" onClick={() => move(1)} aria-label="다음 달"><IconChevron width={18} height={18} /></button>
        </div>
      </header>

      <div className="legend small muted">
        <span><i className="mk done" /> 받은 날</span>
        <span><i className="mk booked" /> 예약</span>
        <span><i className="mk window" /> 권장 기간 시작</span>
      </div>

      <div className="calendar">
        {WEEKDAYS.map((w, i) => (
          <div key={w} className={`cal-wd ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}`}>{w}</div>
        ))}
        {cells.map((k, i) =>
          k ? (
            <button key={k} className={`cal-cell ${k === today ? 'today' : ''} ${k === selected ? 'selected' : ''}`} onClick={() => setSelected(k)}>
              <span className="cal-day">{Number(k.slice(8))}</span>
              <span className="cal-marks">
                {(marks.get(k) ?? []).slice(0, 4).map((m, j) => (
                  <span key={j} className={`mk ${m.kind}`} style={{ ['--item' as string]: m.item.color }} title={`${m.item.name} ${m.label}`}>
                    <span className="mk-name">{m.item.name}</span>
                  </span>
                ))}
              </span>
            </button>
          ) : (
            <div key={`e${i}`} className="cal-cell cal-empty" />
          ),
        )}
      </div>

      <div className="day-panel">
        <h2 className="section-title">{formatDate(selected)}</h2>
        {dayMarks.length === 0 && <p className="muted">일정이 없어요.</p>}
        <ul className="day-list">
          {dayMarks.map((m, i) => (
            <li key={i}>
              <span className="dot" style={{ background: m.item.color }} />
              <strong>{m.item.name}</strong>
              <span className="muted">{m.label}</span>
              {m.status && (
                <span className="day-actions">
                  <button className="btn small" onClick={() => actions.book(m.status!)}>{m.kind === 'booked' ? '예약 변경' : '예약일'}</button>
                  <button className="btn small ghost" onClick={() => actions.exportIcs(m.status!)}>캘린더에 추가</button>
                </span>
              )}
            </li>
          ))}
        </ul>
        {recordTarget && selected <= today && (
          <button className="btn" onClick={() => actions.record(recordTarget.id, selected)}>이 날 기록 추가</button>
        )}
      </div>
      {actions.modals}
    </section>
  );
}
