import { useCallback, useEffect, useState } from 'react';
import type { AppData } from './domain/types';
import type { Update } from './domain/actions';
import { todayKey } from './domain/date';
import { computeAll, needsAttention, reminderMessage } from './domain/status';
import { IconBell, IconCalendar, IconGear, IconHome, IconList, IconSpark } from './components/Icons';
import type { ComponentType, SVGProps } from 'react';
import type { GroupFilter } from './components/GroupTabs';
import { localRepository } from './storage/repository';
import { notifyOncePerDay, webNotifier } from './platform/notifier';
import { HomeView } from './views/HomeView';
import { CalendarView } from './views/CalendarView';
import { HistoryView } from './views/HistoryView';
import { ItemsView } from './views/ItemsView';
import { SettingsView } from './views/SettingsView';

type Tab = 'home' | 'calendar' | 'history' | 'items' | 'settings';

const TABS: { key: Tab; label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { key: 'home', label: '홈', Icon: IconHome },
  { key: 'calendar', label: '캘린더', Icon: IconCalendar },
  { key: 'history', label: '기록', Icon: IconList },
  { key: 'items', label: '관리 항목', Icon: IconSpark },
  { key: 'settings', label: '설정', Icon: IconGear },
];

const repo = localRepository;
const GROUP_KEY = 'skincare-care/group-filter';
const loadGroup = (): GroupFilter => {
  const g = localStorage.getItem(GROUP_KEY);
  return g === 'procedure' || g === 'beauty' ? g : 'all';
};

export default function App() {
  const [data, setData] = useState<AppData>(() => repo.load());
  const [tab, setTab] = useState<Tab>('home');
  const [today, setToday] = useState(todayKey());
  // 전체/시술/미용 선택은 화면을 옮겨도 유지
  const [group, setGroupState] = useState<GroupFilter>(loadGroup);
  const setGroup = useCallback((g: GroupFilter) => {
    setGroupState(g);
    localStorage.setItem(GROUP_KEY, g);
  }, []);

  useEffect(() => repo.save(data), [data]);
  const update: Update = useCallback((fn) => setData(fn), []);

  // 날짜 변경 감지 + 하루 한 번 알림 (앱이 켜져 있는 동안 10분마다 확인)
  useEffect(() => {
    const check = () => {
      const t = todayKey();
      setToday(t);
      if (!data.settings.notifications) return;
      notifyOncePerDay(webNotifier, t, reminderMessage(computeAll(data, t), data.settings.remindDaysBefore));
    };
    check();
    const id = setInterval(check, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, [data]);

  const props = { data, update, today, group, setGroup };
  const alertCount = computeAll(data, today).filter((x) => needsAttention(x, data.settings.remindDaysBefore)).length;

  return (
    <div className="app">
      <nav className="nav" aria-label="주 메뉴">
        <div className="brand" aria-hidden>
          <span className="brand-mark" />
        </div>
        {TABS.map(({ key, label, Icon }) => (
          <button key={key} className={`nav-btn ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)} aria-current={tab === key ? 'page' : undefined} title={label}>
            <Icon />
            <span className="nav-label">{label}</span>
          </button>
        ))}
      </nav>
      <div className="main">
        <header className="topbar">
          <span className="project-name">BeautyCycle</span>
          <button className="round-btn" onClick={() => setTab('home')} title={alertCount ? `확인할 일정 ${alertCount}건` : '확인할 일정 없음'} aria-label="알림">
            <IconBell />
            {alertCount > 0 && <span className="badge">{alertCount}</span>}
          </button>
        </header>
        <main>
          {tab === 'home' && <HomeView {...props} onGoItems={() => setTab('items')} />}
          {tab === 'calendar' && <CalendarView {...props} />}
          {tab === 'history' && <HistoryView {...props} />}
          {tab === 'items' && <ItemsView {...props} />}
          {tab === 'settings' && <SettingsView {...props} />}
        </main>
      </div>
    </div>
  );
}
