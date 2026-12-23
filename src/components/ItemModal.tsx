import { useState } from 'react';
import { Field, Modal } from './Modal';
import { IntervalInput } from './IntervalInput';
import { CATEGORY_LABELS, COLORS, GROUP_CATEGORIES, GROUP_LABELS, PRESETS, type Preset } from '../domain/presets';
import { uid } from '../domain/id';
import type { CareItem, Category, Group } from '../domain/types';

interface Props {
  initial?: CareItem;
  /** 새 항목의 기본 분류 */
  defaultGroup: Group;
  usedColors: string[];
  onSave: (item: CareItem) => void;
  onDelete?: () => void;
  onClose: () => void;
}

export function ItemModal({ initial, defaultGroup, usedColors, onSave, onDelete, onClose }: Props) {
  const isNew = !initial;
  const [item, setItem] = useState<CareItem>(
    initial ?? {
      id: uid(),
      name: '',
      group: defaultGroup,
      category: 'other',
      min: defaultGroup === 'beauty' ? { n: 4, unit: 'week' } : { n: 3, unit: 'month' },
      max: defaultGroup === 'beauty' ? { n: 6, unit: 'week' } : { n: 6, unit: 'month' },
      color: COLORS.find((c) => !usedColors.includes(c)) ?? COLORS[0],
      archived: false,
    },
  );
  const [presetNote, setPresetNote] = useState<string>();
  const set = (patch: Partial<CareItem>) => setItem((x) => ({ ...x, ...patch }));

  const applyPreset = (p: Preset) => {
    set({ name: p.name, group: p.group, category: p.category, min: p.min, max: p.max, targetSessions: p.targetSessions, maintenance: p.maintenance });
    setPresetNote(p.note);
  };

  const switchGroup = (group: Group) => {
    if (group === item.group) return;
    set({ group, category: GROUP_CATEGORIES[group].includes(item.category) ? item.category : 'other' });
    setPresetNote(undefined);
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
      <div className="field">
        <span className="field-label">분류</span>
        <div className="seg seg-wide" role="radiogroup" aria-label="분류">
          {(['procedure', 'beauty'] as Group[]).map((g) => (
            <button key={g} type="button" role="radio" aria-checked={item.group === g} className={item.group === g ? 'on' : ''} onClick={() => switchGroup(g)}>
              {GROUP_LABELS[g]} <span className="muted small">{g === 'procedure' ? '병원·클리닉' : '헤어·네일·속눈썹 등'}</span>
            </button>
          ))}
        </div>
      </div>

      {isNew && (
        <div className="presets">
          <span className="field-label">자주 받는 {GROUP_LABELS[item.group]}에서 고르기</span>
          <div className="chips">
            {PRESETS.filter((p) => p.group === item.group).map((p) => (
              <button key={p.key} type="button" className={`chip ${item.name === p.name ? 'on' : ''}`} onClick={() => applyPreset(p)}>
                {p.name}
              </button>
            ))}
          </div>
          {presetNote && <p className="notice small">{presetNote} — 일반적인 참고값이니 {item.group === 'beauty' ? '샵' : '병원'} 안내에 맞춰 조정하세요.</p>}
        </div>
      )}

      <div className="row">
        <Field label="이름" hint={item.group === 'beauty' ? '예: 커트, 젤네일(손), 속눈썹 연장' : '같은 시술도 부위가 다르면 따로 등록 (예: 레이저제모 · 인중)'}>
          <input value={item.name} onChange={(e) => set({ name: e.target.value })} placeholder={item.group === 'beauty' ? '예: 커트' : '예: 턱보톡스'} autoFocus={!isNew} />
        </Field>
        <Field label="세부 분류">
          <select value={item.category} onChange={(e) => set({ category: e.target.value as Category })}>
            {GROUP_CATEGORIES[item.group].map((k) => (
              <option key={k} value={k}>{CATEGORY_LABELS[k]}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="row">
        <Field label="다음 번까지 최소">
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
        <textarea rows={2} value={item.memo ?? ''} onChange={(e) => set({ memo: e.target.value })} placeholder={item.group === 'beauty' ? '예: 담당 디자이너, 시술 스타일' : '예: 24유닛, 다니는 병원'} />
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
