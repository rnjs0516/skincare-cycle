export type Unit = 'day' | 'week' | 'month';

export interface Interval {
  n: number;
  unit: Unit;
}

/** 큰 분류: 시술(병원) / 미용(샵) */
export type Group = 'procedure' | 'beauty';

export type Category =
  // 시술
  | 'lifting' | 'botox' | 'laser' | 'filler' | 'booster' | 'skin'
  // 미용
  | 'hair' | 'nail' | 'lash' | 'waxing'
  // 공통
  | 'other';

/** 관리 항목: 주기적으로 받는 시술·미용 하나 (예: "레이저제모 - 겨드랑이", "젤네일") */
export interface CareItem {
  id: string;
  name: string;
  group: Group;
  category: Category;
  /** 다음 번까지 권장 최소 간격 */
  min: Interval;
  /** 다음 번까지 권장 최대 간격 */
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

/** 기록: 실제로 받은 날 */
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
