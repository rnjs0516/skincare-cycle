import { useState } from 'react';
import { BookingModal } from '../components/BookingModal';
import { RecordModal } from '../components/RecordModal';
import { setBooking, upsertRecord, type Update } from '../domain/actions';
import { formatDate } from '../domain/date';
import { buildIcs, type CalendarEvent } from '../domain/ics';
import type { ItemStatus } from '../domain/status';
import type { AppData } from '../domain/types';
import { openCalendarFile } from '../platform/files';

/** 홈·캘린더에서 공통으로 쓰는 "기록 추가 / 예약 / 캘린더 추가" 동작 */
export function useCareActions(data: AppData, update: Update, today: string) {
  const [recordFor, setRecordFor] = useState<{ itemId: string; date: string } | null>(null);
  const [bookFor, setBookFor] = useState<ItemStatus | null>(null);

  const items = data.items.filter((i) => !i.archived);

  const modals = (
    <>
      {recordFor && (
        <RecordModal
          items={items}
          initial={recordFor}
          onClose={() => setRecordFor(null)}
          onSave={(r) => {
            update((d) => upsertRecord(d, r));
            setRecordFor(null);
          }}
        />
      )}
      {bookFor && (
        <BookingModal
          status={bookFor}
          today={today}
          onClose={() => setBookFor(null)}
          onSave={(date, note) => {
            update((d) => setBooking(d, bookFor.item.id, date, note));
            setBookFor(null);
          }}
        />
      )}
    </>
  );

  return {
    modals,
    record: (itemId: string, date = today) => setRecordFor({ itemId, date }),
    book: (s: ItemStatus) => setBookFor(s),
    exportIcs: (s: ItemStatus) => {
      const ev = toEvent(s);
      if (ev) openCalendarFile(`${s.item.name}-${ev.date}.ics`, buildIcs([ev]));
    },
  };
}

export function toEvent(s: ItemStatus): CalendarEvent | null {
  if (s.booked) {
    return { uid: `${s.item.id}-booked-${s.booked}`, date: s.booked, title: `${s.item.name} 예약`, description: s.item.bookedNote };
  }
  if (s.windowStart) {
    const range = s.windowEnd && s.windowEnd !== s.windowStart ? `${formatDate(s.windowStart)} ~ ${formatDate(s.windowEnd)}` : formatDate(s.windowStart);
    return { uid: `${s.item.id}-due-${s.windowStart}`, date: s.windowStart, title: `${s.item.name} 받을 시기`, description: `권장 기간: ${range}` };
  }
  return null;
}
