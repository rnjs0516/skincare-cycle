export type Unit = 'day' | 'week' | 'month';

export interface Interval {
  n: number;
  unit: Unit;
}

export type Category = 'lifting' | 'botox' | 'laser' | 'filler' | 'booster' | 'skin' | 'other';

/** 관리 항목: 사용자가 주기적으로 받는 시술 하나 (예: "레이저제모 - 겨드랑이") */
export interface CareItem {
  id: string;
  name: string;
  category: Category;
  /** 다음 시술까지 권장 최소 간격 */
  min: Interval;
  /** 다음 시술까지 권장 최대 간격 */
  max: Interval;
  /** 코스 총 회차 (예: 제모 5회). 없으면 계속 반복 */
  targetSessions?: number;
  /** 코스 완료 후 유지 관리 간격 */
  maintenance?: Interval;
  /** 예약일 (YYYY-MM-DD) */
  bookedOn?: string;
  bookedNote?: string;
  color: string;
  memo?: string;
  archived: boolean;
}

/** 시술 기록: 실제로 받은 날 */
export interface CareRecord {
  id: string;
  itemId: string;
  date: string;
  clinic?: string;
  cost?: number;
  memo?: string;
}

export interface Settings {
  /** 권장 시작일 며칠 전부터 '곧 도래'로 알릴지 */
  remindDaysBefore: number;
  notifications: boolean;
}

export interface AppData {
  version: 1;
  items: CareItem[];
  records: CareRecord[];
  settings: Settings;
}
