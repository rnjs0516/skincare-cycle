import { StatusCard } from '../components/StatusCard';
import { formatDate } from '../domain/date';
import { buildIcs } from '../domain/ics';
import { computeAll, needsAttention } from '../domain/status';
import { openCalendarFile } from '../platform/files';
import { isIOS, isStandalone } from '../platform/env';
import { useState } from 'react';
import { toEvent, useCareActions } from './useCareActions';
import { IconAlert, IconChevron, IconChevronLeft, IconClock, IconSpark, IconWallet } from '../components/Icons';
import type { ReactNode } from 'react';
import { GroupTabs, inGroup } from '../components/GroupTabs';
import type { ViewProps } from './types';

const HINT_KEY = 'skincare-care/install-hint-dismissed';

interface Props extends ViewProps {
  onGoItems: () => void;
}

export function HomeView({ data, update, today, group, setGroup, onGoItems }: Props) {
  const statuses = computeAll(data, today).filter((s) => inGroup(s.item, group));
  const itemsById = new Map(data.items.map((i) => [i.id, i]));
  const records = data.records.filter((r) => { const i = itemsById.get(r.itemId); return !!i && inGroup(i, group); });
  const actions = useCareActions(data, update, today);
  const remind = data.settings.remindDaysBefore;
  const attention = statuses.filter((s) => needsAttention(s, remind));
  const rest = statuses.filter((s) => !needsAttention(s, remind));

  // 통계 연도: 기록이 있는 해 + 올해 중에서 선택 (기본은 올해)
  const currentYear = today.slice(0, 4);
  const years = [...new Set([currentYear, ...records.map((r) => r.date.slice(0, 4))])].sort();
  const [pickedYear, setYear] = useState(currentYear);
  const year = years.includes(pickedYear) ? pickedYear : currentYear;
  const yearIdx = years.indexOf(year);
  const yearLabel = year === currentYear ? '올해' : `${year}년`;
  const yearRecords = records.filter((r) => r.date.startsWith(year));
  const yearCost = yearRecords.reduce((a, r) => a + (r.cost ?? 0), 0);
  const booked = statuses.filter((s) => s.state === 'scheduled').length;

  const [showInstallHint, setShowInstallHint] = useState(() => isIOS && !isStandalone && !localStorage.getItem(HINT_KEY));

  const exportAll = () => {
    const events = statuses.map(toEvent).filter((e) => e !== null);
    openCalendarFile(`BeautyCycle-일정-${today}.ics`, buildIcs(events));
  };

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{formatDate(today)}</p>
          <h1>{attention.length ? `확인할 일정이 ${attention.length}건 있어요` : '지금은 챙길 일정이 없어요'}</h1>
        </div>
        {statuses.length > 0 && (
          <button className="btn ghost" onClick={exportAll} title="모든 예정 일정을 한 번에 캘린더 파일로 저장">
            전체 일정 캘린더로 내보내기
          </button>
        )}
      </header>

      {showInstallHint && (
        <div className="notice install-hint">
          <span>
            Safari 아래쪽 <b>공유 버튼</b> → <b>홈 화면에 추가</b>를 하면 앱처럼 쓸 수 있어요. 홈 화면 앱으로 쓰면 기록도 더 안전하게 보관돼요.
          </span>
          <button className="btn small ghost" onClick={() => { localStorage.setItem(HINT_KEY, '1'); setShowInstallHint(false); }}>닫기</button>
        </div>
      )}

      <div className="stats-head">
        <GroupTabs value={group} onChange={setGroup} />
        <div className="year-switch" role="group" aria-label="횟수·비용 통계 연도" title="횟수·비용 통계 연도">
          <button className="icon-btn" disabled={yearIdx <= 0} onClick={() => setYear(years[yearIdx - 1])} aria-label="이전 해">
            <IconChevronLeft width={16} height={16} />
          </button>
          <span className="year-label">{year}년</span>
          <button className="icon-btn" disabled={yearIdx >= years.length - 1} onClick={() => setYear(years[yearIdx + 1])} aria-label="다음 해">
            <IconChevron width={16} height={16} />
          </button>
        </div>
      </div>

      <div className="stats">
        <Stat icon={<IconAlert />} value={attention.length} title="확인 필요" sub="받을 시기 · 지남 · 임박" />
        <Stat icon={<IconClock />} value={booked} title="예약" sub="잡혀 있는 예약" />
        <Stat icon={<IconSpark />} value={yearRecords.length} title={`${yearLabel} 받은 횟수`} sub={`${year}년 기록`} />
        <Stat icon={<IconWallet />} value={yearCost >= 10000 ? Math.round(yearCost / 10000) : yearCost} unit={yearCost >= 10000 ? '만원' : '원'} title={`${yearLabel} 비용`} sub={`${year}년 비용 합계`} />
      </div>

      {statuses.length === 0 && (
        <div className="empty">
          <p>{group === 'all' ? '등록된 관리 항목이 없어요.' : `등록된 ${group === 'beauty' ? '미용' : '시술'} 항목이 없어요.`}</p>
          <button className="btn primary" onClick={onGoItems}>관리 항목 추가하기</button>
        </div>
      )}

      {attention.length > 0 && (
        <>
          <h2 className="section-title">챙겨야 할 일정</h2>
          <div className="card-grid">
            {attention.map((s) => (
              <StatusCard key={s.item.id} s={s} today={today} onRecord={() => actions.record(s.item.id)} onBook={() => actions.book(s)} onIcs={() => actions.exportIcs(s)} />
            ))}
          </div>
        </>
      )}

      {rest.length > 0 && (
        <>
          <h2 className="section-title">다른 항목</h2>
          <div className="card-grid">
            {rest.map((s) => (
              <StatusCard key={s.item.id} s={s} today={today} onRecord={() => actions.record(s.item.id)} onBook={() => actions.book(s)} onIcs={() => actions.exportIcs(s)} />
            ))}
          </div>
        </>
      )}

      <p className="disclaimer">권장 간격은 일반적인 참고값이에요. 시술은 담당 의사, 미용은 담당 디자이너의 안내를 따르세요.</p>
      {actions.modals}
    </section>
  );
}

function Stat({ icon, value, unit, title, sub }: { icon: ReactNode; value: number; unit?: string; title: string; sub: string }) {
  return (
    <div className="panel stat">
      <span className="stat-icon">{icon}</span>
      <span className="stat-value">
        {value.toLocaleString('ko-KR')}
        {unit && <small>{unit}</small>}
      </span>
      <span className="stat-text">
        <strong>{title}</strong>
        <span>{sub}</span>
      </span>
    </div>
  );
}
