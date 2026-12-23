import { useState } from 'react';
import { ItemModal } from '../components/ItemModal';
import { deleteItem, upsertItem } from '../domain/actions';
import { formatInterval, formatRange } from '../domain/date';
import { CATEGORY_LABELS, GROUP_LABELS } from '../domain/presets';
import type { CareItem, Group } from '../domain/types';
import { GroupTabs, inGroup } from '../components/GroupTabs';
import type { ViewProps } from './types';

export function ItemsView({ data, update, group, setGroup }: ViewProps) {
  const [editing, setEditing] = useState<CareItem | 'new' | null>(null);
  const count = (id: string) => data.records.filter((r) => r.itemId === id).length;
  const shown = data.items.filter((i) => inGroup(i, group));
  const archived = shown.filter((i) => i.archived);
  const groups: Group[] = group === 'all' ? ['procedure', 'beauty'] : [group];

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
          <h1>주기적으로 받는 관리</h1>
        </div>
        <div className="inline">
          <GroupTabs value={group} onChange={setGroup} />
          <button className="btn primary" onClick={() => setEditing('new')}>+ 항목 추가</button>
        </div>
      </header>

      {groups.map((g) => {
        const list = shown.filter((i) => i.group === g && !i.archived);
        return (
          <div key={g}>
            {groups.length > 1 && <h2 className="section-title">{GROUP_LABELS[g]}</h2>}
            {list.length === 0 ? (
              <div className="empty">
                <p>{g === 'beauty' ? '커트, 펌, 네일, 속눈썹처럼 주기적으로 받는 미용을 추가하세요.' : '울쎄라, 보톡스, 제모처럼 주기적으로 받는 시술을 추가하세요.'}</p>
              </div>
            ) : (
              <ul className="item-list">{list.map(row)}</ul>
            )}
          </div>
        );
      })}

      {archived.length > 0 && (
        <>
          <h2 className="section-title">보관함</h2>
          <ul className="item-list archived">{archived.map(row)}</ul>
        </>
      )}

      {editing && (
        <ItemModal
          initial={editing === 'new' ? undefined : editing}
          defaultGroup={group === 'beauty' ? 'beauty' : 'procedure'}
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
