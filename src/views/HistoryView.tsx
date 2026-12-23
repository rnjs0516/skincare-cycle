import { useState } from 'react';
import { RecordModal } from '../components/RecordModal';
import { deleteRecord, upsertRecord } from '../domain/actions';
import { formatDate } from '../domain/date';
import type { CareRecord } from '../domain/types';
import { GroupTabs, inGroup } from '../components/GroupTabs';
import type { ViewProps } from './types';

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

export function HistoryView({ data, update, today, group, setGroup }: ViewProps) {
  const [pickedItem, setFilter] = useState('');
  const [editing, setEditing] = useState<(Partial<CareRecord> & { date: string }) | null>(null);
  const items = new Map(data.items.map((i) => [i.id, i]));

  const groupItems = data.items.filter((i) => inGroup(i, group));
  // 고른 항목이 현재 분류에 없으면 전체로
  const filter = groupItems.some((i) => i.id === pickedItem) ? pickedItem : '';
  const groupIds = new Set(groupItems.map((i) => i.id));

  const records = data.records
    .filter((r) => groupIds.has(r.itemId) && (!filter || r.itemId === filter))
    .sort((a, b) => b.date.localeCompare(a.date));

  const byYear = new Map<string, CareRecord[]>();
  for (const r of records) byYear.set(r.date.slice(0, 4), [...(byYear.get(r.date.slice(0, 4)) ?? []), r]);

  // 항목별 회차 번호
  const sessionNo = new Map<string, number>();
  for (const item of data.items) {
    data.records.filter((r) => r.itemId === item.id).sort((a, b) => a.date.localeCompare(b.date)).forEach((r, i) => sessionNo.set(r.id, i + 1));
  }

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">기록</p>
          <h1>기록 {records.length}건</h1>
        </div>
        <div className="inline">
          <GroupTabs value={group} onChange={setGroup} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="항목 필터">
            <option value="">전체 항목</option>
            {groupItems.map((i) => (
              <option key={i.id} value={i.id}>{i.name}{i.archived ? ' (보관)' : ''}</option>
            ))}
          </select>
          <button className="btn primary" disabled={!data.items.length} onClick={() => setEditing({ date: today, itemId: filter || groupItems.find((i) => !i.archived)?.id || data.items.find((i) => !i.archived)?.id })}>
            + 기록 추가
          </button>
        </div>
      </header>

      {records.length === 0 && <div className="empty"><p>아직 기록이 없어요.</p></div>}

      {[...byYear.entries()].map(([year, list]) => {
        const sum = list.reduce((a, r) => a + (r.cost ?? 0), 0);
        return (
          <div key={year} className="year-block">
            <h2 className="section-title">
              {year}년 <span className="muted small">{list.length}건{sum ? ` · ${won(sum)}` : ''}</span>
            </h2>
            <ul className="record-list">
              {list.map((r) => {
                const item = items.get(r.itemId)!;
                return (
                  <li key={r.id}>
                    <button className="record-row" onClick={() => setEditing(r)}>
                      <span className="dot" style={{ background: item.color }} />
                      <span className="rr-date">{formatDate(r.date)}</span>
                      <span className="rr-name">
                        {item.name} <span className="muted small">{sessionNo.get(r.id)}회차</span>
                      </span>
                      <span className="rr-meta muted small">{[r.clinic, r.memo].filter(Boolean).join(' · ')}</span>
                      <span className="rr-cost">{r.cost ? won(r.cost) : ''}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      {editing && (
        <RecordModal
          items={data.items}
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(r) => {
            update((d) => upsertRecord(d, r));
            setEditing(null);
          }}
          onDelete={
            editing.id
              ? () => {
                  if (confirm('이 기록을 삭제할까요?')) {
                    update((d) => deleteRecord(d, editing.id!));
                    setEditing(null);
                  }
                }
              : undefined
          }
        />
      )}
    </section>
  );
}
