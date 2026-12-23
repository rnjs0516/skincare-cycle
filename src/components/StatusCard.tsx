import { diffDays, formatDate, formatRange, formatShort } from '../domain/date';
import { STATE_LABELS, describeTiming, type ItemStatus } from '../domain/status';
import { IconDownload } from './Icons';
import { GROUP_LABELS } from '../domain/presets';

interface Props {
  s: ItemStatus;
  today: string;
  onRecord: () => void;
  onBook: () => void;
  onIcs: () => void;
}

export function StatusCard({ s, today, onRecord, onBook, onIcs }: Props) {
  const { item } = s;
  const progress = intervalProgress(s, today);
  return (
    <article className={`panel status-card state-${s.state}`} style={{ ['--item' as string]: item.color }}>
      <header className="sc-head">
        <span className="sc-dot" />
        <div className="sc-title">
          <h3>{item.name}</h3>
          <p className="muted small">
            {GROUP_LABELS[item.group]} · {formatRange(item.min, item.max)}마다
            {item.targetSessions ? ` · ${Math.min(s.sessions, item.targetSessions)}/${item.targetSessions}회` : ''}
          </p>
        </div>
        <span className={`pill pill-${s.state}`}>{STATE_LABELS[s.state]}</span>
      </header>

      <div className="sc-body">
        <Ring value={progress} label={ringLabel(s)} />
        <div className="sc-info">
          <div className="sc-timing">{describeTiming(s)}</div>
          <dl className="sc-dates">
            <div>
              <dt>최근 받은 날</dt>
              <dd>{s.last ? formatDate(s.last.date) : '—'}</dd>
            </div>
            <div>
              <dt>{s.booked ? '예약일' : '다음 권장 기간'}</dt>
              <dd>
                {s.booked
                  ? `${formatDate(s.booked)}${item.bookedNote ? ` · ${item.bookedNote}` : ''}`
                  : s.windowStart
                    ? s.windowStart === s.windowEnd
                      ? formatDate(s.windowStart)
                      : `${formatShort(s.windowStart, today)} ~ ${formatShort(s.windowEnd!, today)}`
                    : '—'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <footer className="sc-actions">
        <button className="btn primary" onClick={onRecord}>기록 추가</button>
        <button className="btn outline" onClick={onBook}>{s.booked ? '예약 변경' : '예약일'}</button>
        {(s.booked || s.windowStart) && (
          <button className="btn link" onClick={onIcs} title="휴대폰·PC 캘린더에 알람과 함께 추가">
            <IconDownload width={16} height={16} /> 캘린더에 추가
          </button>
        )}
      </footer>
    </article>
  );
}

/** 템플릿의 원형 게이지: 최근 받은 날부터 권장 기간 끝까지 경과율 */
function Ring({ value, label }: { value: number | null; label: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const v = value ?? 0;
  return (
    <div className="ring" aria-hidden>
      <svg viewBox="0 0 80 80" width="84" height="84">
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#3b6cff" />
            <stop offset="55%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#6fd0d6" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r={r} className="ring-track" />
        {value !== null && (
          <circle cx="40" cy="40" r={r} className="ring-value" strokeDasharray={`${(v / 100) * c} ${c}`} transform="rotate(-90 40 40)" />
        )}
      </svg>
      <span className="ring-label">{label}</span>
    </div>
  );
}

function ringLabel(s: ItemStatus): string {
  if (s.state === 'new') return '—';
  if (s.state === 'complete') return '완료';
  const d = s.dday ?? 0;
  if (s.state === 'overdue') return '지남';
  if (d <= 0) return 'NOW';
  return `D-${d}`;
}

function intervalProgress(s: ItemStatus, today: string): number | null {
  if (!s.last || !s.windowEnd) return null;
  const total = diffDays(s.last.date, s.windowEnd);
  if (total <= 0) return 100;
  return Math.max(0, Math.min(100, (diffDays(s.last.date, today) / total) * 100));
}
