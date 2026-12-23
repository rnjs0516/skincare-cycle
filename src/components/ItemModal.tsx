import { useState } from 'react';
import { Field, Modal } from './Modal';
import { IntervalInput } from './IntervalInput';
import { CATEGORY_LABELS, COLORS, PRESETS, type Preset } from '../domain/presets';
import { uid } from '../domain/id';
import type { CareItem, Category } from '../domain/types';

interface Props {
  initial?: CareItem;
  usedColors: string[];
  onSave: (item: CareItem) => void;
  onDelete?: () => void;
  onClose: () => void;
}

export function ItemModal({ initial, usedColors, onSave, onDelete, onClose }: Props) {
  const isNew = !initial;
  const [item, setItem] = useState<CareItem>(
    initial ?? {
      id: uid(),
      name: '',
      category: 'other',
      min: { n: 3, unit: 'month' },
      max: { n: 6, unit: 'month' },
      color: COLORS.find((c) => !usedColors.includes(c)) ?? COLORS[0],
      archived: false,
    },
  );
  const [presetNote, setPresetNote] = useState<string>();
  const set = (patch: Partial<CareItem>) => setItem((x) => ({ ...x, ...patch }));

  const applyPreset = (p: Preset) => {
    set({ name: p.name, category: p.category, min: p.min, max: p.max, targetSessions: p.targetSessions, maintenance: p.maintenance });
    setPresetNote(p.note);
  };

  const valid = item.name.trim().length > 0;

  return (
    <Modal
      title={isNew ? '관리 항목 추가' : '관리 항목 수정'}
      onClose={onClose}
      footer={
        <>
          {onDelete && <button className="btn danger ghost" onClick={onDelete}>삭제</button>}
          <span className="spacer" />
          <button className="btn" onClick={onClose}>취소</button>
          <button className="btn primary" disabled={!valid} onClick={() => onSave({ ...item, name: item.name.trim(), memo: item.memo?.trim() || undefined })}>저장</button>
        </>
      }
    >
      {isNew && (
        <div className="presets">
          <span className="field-label">자주 받는 시술에서 고르기</span>
          <div className="chips">
            {PRESETS.map((p) => (
              <button key={p.key} type="button" className={`chip ${item.name === p.name ? 'on' : ''}`} onClick={() => applyPreset(p)}>
                {p.name}
              </button>
            ))}
          </div>
          {presetNote && <p className="notice small">{presetNote} — 일반적인 참고값이니 병원 안내에 맞춰 조정하세요.</p>}
        </div>
      )}

      <div className="row">
        <Field label="이름" hint="같은 시술도 부위가 다르면 따로 등록 (예: 레이저제모 · 인중)">
          <input value={item.name} onChange={(e) => set({ name: e.target.value })} placeholder="예: 턱보톡스" autoFocus={!isNew} />
        </Field>
        <Field label="분류">
          <select value={item.category} onChange={(e) => set({ category: e.target.value as Category })}>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="row">
        <Field label="다음 시술까지 최소">
          <IntervalInput value={item.min} onChange={(min) => set({ min })} />
        </Field>
        <Field label="최대">
          <IntervalInput value={item.max} onChange={(max) => set({ max })} />
        </Field>
      </div>

      <div className="row">
        <Field label="코스 회차" hint="비워두면 계속 반복">
          <input type="number" min={1} value={item.targetSessions ?? ''} onChange={(e) => set({ targetSessions: e.target.value === '' ? undefined : Math.max(1, Number(e.target.value)) })} placeholder="예: 5" />
        </Field>
        <Field label="코스 후 유지 주기" hint="코스 완료 후 다음 권장일">
          {item.maintenance ? (
            <div className="inline">
              <IntervalInput value={item.maintenance} onChange={(maintenance) => set({ maintenance })} />
              <button type="button" className="icon-btn" onClick={() => set({ maintenance: undefined })} aria-label="유지 주기 없음">×</button>
            </div>
          ) : (
            <button type="button" className="btn ghost" disabled={!item.targetSessions} onClick={() => set({ maintenance: { n: 6, unit: 'month' } })}>+ 설정</button>
          )}
        </Field>
      </div>

      <Field label="색상">
        <div className="swatches">
          {COLORS.map((c) => (
            <button key={c} type="button" className={`swatch ${item.color === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ color: c })} aria-label={c} />
          ))}
        </div>
      </Field>

      <Field label="메모">
        <textarea rows={2} value={item.memo ?? ''} onChange={(e) => set({ memo: e.target.value })} placeholder="예: 24유닛, 다니는 병원" />
      </Field>

      {!isNew && (
        <label className="check-row">
          <input type="checkbox" className="switch" checked={item.archived} onChange={(e) => set({ archived: e.target.checked })} />
          보관 (더 이상 받지 않음 · 홈과 알림에서 숨김)
        </label>
      )}
    </Modal>
  );
}
