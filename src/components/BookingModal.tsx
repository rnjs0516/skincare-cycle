import { useState } from 'react';
import { Field, Modal } from './Modal';
import { formatDate } from '../domain/date';
import type { ItemStatus } from '../domain/status';

interface Props {
  status: ItemStatus;
  today: string;
  onSave: (date?: string, note?: string) => void;
  onClose: () => void;
}

export function BookingModal({ status, today, onSave, onClose }: Props) {
  const { item } = status;
  const [date, setDate] = useState(status.booked ?? (status.windowStart && status.windowStart > today ? status.windowStart : today));
  const [note, setNote] = useState(item.bookedNote ?? '');

  return (
    <Modal
      title={`${item.name} 예약일`}
      onClose={onClose}
      footer={
        <>
          {status.booked && <button className="btn danger ghost" onClick={() => onSave(undefined, undefined)}>예약 취소</button>}
          <span className="spacer" />
          <button className="btn" onClick={onClose}>취소</button>
          <button className="btn primary" disabled={!date || date < today} onClick={() => onSave(date, note.trim() || undefined)}>저장</button>
        </>
      }
    >
      {status.windowStart && (
        <p className="notice">
          권장 기간: {formatDate(status.windowStart)}
          {status.windowEnd !== status.windowStart && <> ~ {formatDate(status.windowEnd!)}</>}
        </p>
      )}
      <Field label="예약일">
        <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="메모">
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="예: 오후 3시, 강남점" />
      </Field>
    </Modal>
  );
}
