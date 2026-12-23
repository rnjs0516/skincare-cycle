import { useState } from 'react';
import { ItemModal } from '../components/ItemModal';
import { deleteItem, upsertItem, type Update } from '../domain/actions';
import { formatInterval, formatRange } from '../domain/date';
import { CATEGORY_LABELS } from '../domain/presets';
import type { AppData, CareItem } from '../domain/types';

interface Props {
  data: AppData;
  update: Update;
  today: string;
}

export function ItemsView({ data, update }: Props) {
  const [editing, setEditing] = useState<CareItem | 'new' | null>(null);
  const count = (id: string) => data.records.filter((r) => r.itemId === id).length;
  const active = data.items.filter((i) => !i.archived);
  const archived = data.items.filter((i) => i.archived);

  const row = (i: CareItem) => (
    <li key={i.id}>
      <button className="item-row" onClick={() => setEditing(i)}>
        <span className="dot lg" style={{ background: i.color }} />
        <span className="ir-main">
          <strong>{i.name}</strong>
          <span className="muted small">
            {CATEGORY_LABELS[i.category]} · {formatRange(i.min, i.max)} 간격
            {i.targetSessions ? ` · 코스 ${i.targetSessions}회` : ''}
            {i.maintenance ? ` · 이후 ${formatInterval(i.maintenance)}마다` : ''}
          </span>
        </span>
        <span className="muted small">기록 {count(i.id)}건</span>
      </button>
    </li>
  );

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">관리 항목</p>
          <h1>받고 있는 시술</h1>
        </div>
        <button className="btn primary" onClick={() => setEditing('new')}>+ 항목 추가</button>
      </header>

      {active.length === 0 && <div className="empty"><p>울쎄라, 보톡스, 제모처럼 주기적으로 받는 시술을 추가하세요.</p></div>}
      <ul className="item-list">{active.map(row)}</ul>

      {archived.length > 0 && (
        <>
          <h2 className="section-title">보관함</h2>
          <ul className="item-list archived">{archived.map(row)}</ul>
        </>
      )}

      {editing && (
        <ItemModal
          initial={editing === 'new' ? undefined : editing}
          usedColors={data.items.map((i) => i.color)}
          onClose={() => setEditing(null)}
          onSave={(item) => {
            update((d) => upsertItem(d, item));
            setEditing(null);
          }}
          onDelete={
            editing === 'new'
              ? undefined
              : () => {
                  const n = count(editing.id);
                  if (confirm(n ? `"${editing.name}"과 기록 ${n}건을 모두 삭제할까요?\n기록을 남기려면 '보관'을 사용하세요.` : `"${editing.name}"을 삭제할까요?`)) {
                    update((d) => deleteItem(d, editing.id));
                    setEditing(null);
                  }
                }
          }
        />
      )}
    </section>
  );
}
