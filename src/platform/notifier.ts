/**
 * 알림 추상화. 데스크톱(Electron)/브라우저는 Web Notification API,
 * 모바일로 옮길 때 @capacitor/local-notifications 구현으로 교체한다.
 */
import { isIOS } from './env';

export interface Notifier {
  isSupported(): boolean;
  requestPermission(): Promise<boolean>;
  notify(title: string, body: string): void;
}

export const webNotifier: Notifier = {
  // iPhone(Safari·홈 화면 앱)은 예약 로컬 알림을 지원하지 않음 → 캘린더 알람으로 안내
  isSupported: () => 'Notification' in window && !isIOS,
  async requestPermission() {
    if (!webNotifier.isSupported()) return false;
    if (Notification.permission === 'granted') return true;
    return (await Notification.requestPermission()) === 'granted';
  },
  notify(title, body) {
    if (webNotifier.isSupported() && Notification.permission === 'granted') new Notification(title, { body });
  },
};

const LAST_KEY = 'skincare-care/last-notified';

/** 하루 한 번만 알림 */
export function notifyOncePerDay(notifier: Notifier, today: string, msg: { title: string; body: string } | null) {
  if (!msg || localStorage.getItem(LAST_KEY) === today) return;
  notifier.notify(msg.title, msg.body);
  localStorage.setItem(LAST_KEY, today);
}
