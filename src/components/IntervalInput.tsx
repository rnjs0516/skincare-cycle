import type { Interval, Unit } from '../domain/types';

export function IntervalInput({ value, onChange }: { value: Interval; onChange: (v: Interval) => void }) {
  return (
    <div className="interval-input">
      <input type="number" min={1} max={999} value={value.n} onChange={(e) => onChange({ ...value, n: Math.max(1, Number(e.target.value) || 1) })} />
      <select value={value.unit} onChange={(e) => onChange({ ...value, unit: e.target.value as Unit })}>
        <option value="day">일</option>
        <option value="week">주</option>
        <option value="month">개월</option>
      </select>
    </div>
  );
}
