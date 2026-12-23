import { useRef, useState } from 'react';
import type { Update } from '../domain/actions';
import { createEmptyData, createSampleData } from '../domain/sample';
import type { AppData } from '../domain/types';
import { parseAppData } from '../domain/validate';
import { downloadText, readTextFile } from '../platform/files';
import { webNotifier } from '../platform/notifier';
import { NumberInput } from '../components/NumberInput';

interface Props {
  data: AppData;
  update: Update;
  today: string;
}

export function SettingsView({ data, update, today }: Props) {
  const canNotify = webNotifier.isSupported();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string>();
  const setSettings = (patch: Partial<AppData['settings']>) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));

  const toggleNotifications = async (on: boolean) => {
    if (on && !(await webNotifier.requestPermission())) {
      setMsg('알림 권한이 거부되어 있어요. 시스템 설정에서 알림을 허용해주세요.');
      return;
    }
    setSettings({ notifications: on });
  };

  const importFile = async (file: File) => {
    try {
      const next = parseAppData(JSON.parse(await readTextFile(file)));
      if (confirm(`관리 항목 ${next.items.length}개, 기록 ${next.records.length}건으로 현재 데이터를 바꿀까요?`)) {
        update(() => next);
        setMsg('백업을 불러왔어요.');
      }
    } catch (e) {
      setMsg(`불러오지 못했어요: ${e instanceof Error ? e.message : e}`);
    }
  };

  return (
    <section className="page narrow">
      <header className="page-head">
        <div>
          <p className="eyebrow">설정</p>
          <h1>알림과 데이터</h1>
        </div>
      </header>

      {msg && <p className="notice" role="status">{msg}</p>}

      <div className="panel settings-group">
        <h2 className="section-title">알림</h2>
        {canNotify && (
          <label className="check-row">
            <input type="checkbox" className="switch" checked={data.settings.notifications} onChange={(e) => toggleNotifications(e.target.checked)} />
            앱을 켜면 하루 한 번 알림으로 알려주기
          </label>
        )}
        <label className="field inline-field">
          <span>권장 기간 시작</span>
          <NumberInput min={0} max={60} value={data.settings.remindDaysBefore} onChange={(n) => setSettings({ remindDaysBefore: n })} />
          <span>일 전부터 '곧 받을 시기'로 표시</span>
        </label>
        {canNotify && (
          <div className="inline">
            <button className="btn" onClick={async () => { if (await webNotifier.requestPermission()) webNotifier.notify('알림 테스트', '알림이 이렇게 표시돼요.'); else setMsg('알림 권한이 없어요.'); }}>
              알림 테스트
            </button>
          </div>
        )}
        <p className="muted small">
          {canNotify
            ? <>PC 알림은 앱이 실행 중일 때만 동작해요. 잊지 않으려면 홈의 <b>캘린더에 추가</b>로 휴대폰·아웃룩 캘린더에 일정을 넣어두세요 (전날·당일 오전 9시 30분 알람 포함).</>
            : <>iPhone에서는 홈의 <b>캘린더에 추가</b>를 눌러 아이폰 캘린더에 일정을 넣어두세요. 전날·당일 오전 9시 30분에 캘린더 알람이 울려요.</>}
        </p>
      </div>

      <div className="panel settings-group">
        <h2 className="section-title">백업</h2>
        <p className="muted small">데이터는 이 기기에만 저장돼요 (PC와 iPhone은 따로 저장). 백업 파일로 기기 간에 옮길 수 있어요.</p>
        <div className="inline">
          <button className="btn" onClick={() => downloadText(`BeautyCycle-백업-${today}.json`, JSON.stringify(data, null, 2), 'application/json')}>백업 파일 저장</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>백업 불러오기</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importFile(f); e.target.value = ''; }} />
        </div>
      </div>

      <div className="panel settings-group">
        <h2 className="section-title">초기화</h2>
        <div className="inline">
          <button className="btn ghost" onClick={() => confirm('예시 데이터로 바꿀까요? 현재 데이터는 사라져요.') && update(() => createSampleData(today))}>예시 데이터로 초기화</button>
          <button className="btn danger ghost" onClick={() => confirm('모든 관리 항목과 기록을 삭제할까요?') && update(() => ({ ...createEmptyData(), settings: data.settings }))}>모두 삭제</button>
        </div>
      </div>
    </section>
  );
}
