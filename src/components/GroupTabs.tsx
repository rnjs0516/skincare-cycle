import type { CareItem, Group } from '../domain/types';

export type GroupFilter = 'all' | Group;

const TABS: { key: GroupFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'procedure', label: '시술' },
  { key: 'beauty', label: '미용' },
];

/** [전체 | 시술 | 미용] 전환 */
export function GroupTabs({ value, onChange }: { value: GroupFilter; onChange: (g: GroupFilter) => void }) {
  return (
    <div className="seg" role="tablist" aria-label="분류">
      {TABS.map((t) => (
        <button key={t.key} role="tab" aria-selected={value === t.key} className={value === t.key ? 'on' : ''} onClick={() => onChange(t.key)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export const inGroup = (item: Pick<CareItem, 'group'>, filter: GroupFilter) => filter === 'all' || item.group === filter;
