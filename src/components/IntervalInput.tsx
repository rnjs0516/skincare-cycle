import type { Interval, Unit } from '../domain/types';
import { NumberInput } from './NumberInput';

export function IntervalInput({ value, onChange }: { value: Interval; onChange: (v: Interval) => void }) {
  return (
    <div className="interval-input">
      <NumberInput min={1} max={999} value={value.n} onChange={(n) => onChange({ ...value, n })} />
      <select value={value.unit} onChange={(e) => onChange({ ...value, unit: e.target.value as Unit })}>
        <option value="day">일</option>
        <option value="week">주</option>
        <option value="month">개월</option>
      </select>
    </div>
  );
}
