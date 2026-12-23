import { useState } from 'react';
import { Field, Modal } from './Modal';
import { isDateKey } from '../domain/date';
import { uid } from '../domain/id';
import type { CareItem, CareRecord } from '../domain/types';

interface Props {
  items: CareItem[];
  initial: Partial<CareRecord> & { date: string };
  onSave: (r: CareRecord) => void;
  onDelete?: () => void;
  onClose: () => void;
}

export function RecordModal({ items, initial, onSave, onDelete, onClose }: Props) {
  const [r, setR] = useState<CareRecord>({ id: uid(), itemId: items[0]?.id ?? '', ...initial });
  const set = (patch: Partial<CareRecord>) => setR((x) => ({ ...x, ...patch }));
  const valid = !!r.itemId && isDateKey(r.date);

  return (
    <Modal
      title={initial.id ? '시술 기록 수정' : '시술 기록'}
      onClose={onClose}
      footer={
        <>
          {onDelete && <button className="btn danger ghost" onClick={onDelete}>삭제</button>}
          <span className="spacer" />
          <button className="btn" onClick={onClose}>취소</button>
          <button className="btn primary" disabled={!valid} onClick={() => onSave(clean(r))}>저장</button>
        </>
      }
    >
      <Field label="관리 항목">
        <select value={r.itemId} onChange={(e) => set({ itemId: e.target.value })}>
          {items.map((i) => (
            <option key={i.id} value={i.id}>{i.name}</option>
          ))}
        </select>
      </Field>
      <Field label="시술일">
        <input type="date" value={r.date} onChange={(e) => set({ date: e.target.value })} />
      </Field>
      <div className="row">
        <Field label="병원">
          <input value={r.clinic ?? ''} onChange={(e) => set({ clinic: e.target.value })} placeholder="선택" />
        </Field>
        <Field label="비용 (원)">
          <input type="number" min={0} step={1000} value={r.cost ?? ''} onChange={(e) => set({ cost: e.target.value === '' ? undefined : Number(e.target.value) })} placeholder="선택" />
        </Field>
      </div>
      <Field label="메모">
        <textarea rows={3} value={r.memo ?? ''} onChange={(e) => set({ memo: e.target.value })} placeholder="샷 수, 용량(유닛), 담당 의사, 부작용 등" />
      </Field>
    </Modal>
  );
}

function clean(r: CareRecord): CareRecord {
  return { ...r, clinic: r.clinic?.trim() || undefined, memo: r.memo?.trim() || undefined };
}
