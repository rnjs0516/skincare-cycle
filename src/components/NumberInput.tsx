import { useEffect, useState } from 'react';

/** 입력 중에는 빈칸을 허용하고, 칸을 벗어날 때 min~max 범위의 정수로 확정한다. */
export function NumberInput({ value, onChange, min, max }: { value: number; onChange: (n: number) => void; min: number; max: number }) {
  const [draft, setDraft] = useState(String(value));
  // 바깥에서 값이 바뀐 경우(프리셋 선택 등)에만 입력칸을 맞춘다.
  useEffect(() => setDraft((d) => (d !== '' && Number(d) === value ? d : String(value))), [value]);

  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n)));

  return (
    <input
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      value={draft}
      onChange={(e) => {
        setDraft(e.target.value);
        if (e.target.value !== '' && Number.isFinite(Number(e.target.value))) onChange(clamp(Number(e.target.value)));
      }}
      onBlur={() => {
        const n = draft === '' || !Number.isFinite(Number(draft)) ? value : clamp(Number(draft));
        setDraft(String(n));
        if (n !== value) onChange(n);
      }}
    />
  );
}
