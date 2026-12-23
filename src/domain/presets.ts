import type { Category, Group, Interval } from './types';


const w = (n: number): Interval => ({ n, unit: 'week' });
const m = (n: number): Interval => ({ n, unit: 'month' });

export interface Preset {
  key: string;
  name: string;
  group: Group;
  category: Category;
  min: Interval;
  max: Interval;
  targetSessions?: number;
  maintenance?: Interval;
  note: string;
}

/**
 * 일반적으로 알려진 참고 간격. 개인 상태·제품·시술 강도·모발 상태에 따라 다르므로
 * 실제 주기는 병원·샵의 안내를 따르도록 앱에서 안내한다.
 */
export const PRESETS: Preset[] = [
  { key: 'ulthera', group: 'procedure', name: '울쎄라', category: 'lifting', min: m(6), max: m(12), note: '초음파 리프팅. 보통 6~12개월 간격' },
  { key: 'thermage', group: 'procedure', name: '써마지', category: 'lifting', min: m(6), max: m(12), note: '고주파 리프팅. 보통 1년 내외 간격' },
  { key: 'shrink', group: 'procedure', name: '슈링크', category: 'lifting', min: w(4), max: m(3), note: '초음파 리프팅. 보통 1~3개월 간격' },
  { key: 'inmode', group: 'procedure', name: '인모드', category: 'lifting', min: w(2), max: w(4), targetSessions: 3, maintenance: m(3), note: '2~4주 간격 3회 후 유지 관리' },
  { key: 'jaw-botox', group: 'procedure', name: '턱보톡스', category: 'botox', min: m(3), max: m(6), note: '사각턱(교근) 보톡스. 보통 3~6개월 간격' },
  { key: 'salivary-botox', group: 'procedure', name: '침샘보톡스', category: 'botox', min: m(3), max: m(6), note: '침샘(이하선·악하선) 보톡스. 보통 3~6개월 간격' },
  { key: 'skin-botox', group: 'procedure', name: '스킨보톡스', category: 'botox', min: m(2), max: m(3), note: '보통 2~3개월 간격' },
  { key: 'trap-botox', group: 'procedure', name: '승모근보톡스', category: 'botox', min: m(3), max: m(6), note: '보통 3~6개월 간격' },
  { key: 'laser-hair', group: 'procedure', name: '레이저제모', category: 'laser', min: w(4), max: w(6), targetSessions: 5, note: '부위별로 따로 등록하세요. 보통 4~6주 간격 5회 이상' },
  { key: 'pico', group: 'procedure', name: '피코토닝', category: 'laser', min: w(1), max: w(2), targetSessions: 10, note: '보통 1~2주 간격 10회 내외' },
  { key: 'rejuran', group: 'procedure', name: '리쥬란', category: 'booster', min: w(2), max: w(4), targetSessions: 3, maintenance: m(6), note: '2~4주 간격 3회 후 6개월마다 유지' },
  { key: 'filler', group: 'procedure', name: '필러', category: 'filler', min: m(6), max: m(12), note: '부위·제품에 따라 6~12개월 이상' },

  // 미용
  { key: 'cut', group: 'beauty', name: '커트', category: 'hair', min: w(4), max: w(8), note: '짧은 머리는 4주, 긴 머리는 2개월 내외' },
  { key: 'perm', group: 'beauty', name: '펌', category: 'hair', min: m(3), max: m(4), note: '보통 3~4개월 간격' },
  { key: 'dye', group: 'beauty', name: '염색', category: 'hair', min: w(4), max: w(8), note: '뿌리 염색 기준 4~8주' },
  { key: 'clinic-hair', group: 'beauty', name: '두피·모발 클리닉', category: 'hair', min: w(2), max: w(4), note: '보통 2~4주 간격' },
  { key: 'gel-nail', group: 'beauty', name: '젤네일', category: 'nail', min: w(3), max: w(4), note: '보통 3~4주 간격' },
  { key: 'pedicure', group: 'beauty', name: '페디큐어', category: 'nail', min: w(4), max: w(6), note: '보통 4~6주 간격' },
  { key: 'lash-ext', group: 'beauty', name: '속눈썹 연장', category: 'lash', min: w(3), max: w(4), note: '리터치 기준 3~4주' },
  { key: 'lash-perm', group: 'beauty', name: '속눈썹 펌', category: 'lash', min: w(4), max: w(6), note: '보통 4~6주 간격' },
  { key: 'brow-tattoo', group: 'beauty', name: '눈썹 반영구', category: 'lash', min: m(12), max: m(24), note: '리터치 기준 1~2년' },
  { key: 'waxing', group: 'beauty', name: '왁싱', category: 'waxing', min: w(4), max: w(6), note: '보통 4~6주 간격' },
];

export const GROUP_LABELS: Record<Group, string> = { procedure: '시술', beauty: '미용' };

/** 분류별로 고를 수 있는 세부 분류 */
export const GROUP_CATEGORIES: Record<Group, Category[]> = {
  procedure: ['lifting', 'botox', 'laser', 'filler', 'booster', 'skin', 'other'],
  beauty: ['hair', 'nail', 'lash', 'waxing', 'other'],
};

/** 저장된 group이 없을 때(이전 버전 데이터) 세부 분류로 추정 */
export function groupOf(category: Category): Group {
  return GROUP_CATEGORIES.beauty.includes(category) && category !== 'other' ? 'beauty' : 'procedure';
}

export const CATEGORY_LABELS: Record<Category, string> = {
  lifting: '리프팅',
  botox: '보톡스',
  laser: '레이저',
  filler: '필러',
  booster: '스킨부스터',
  skin: '피부관리',
  hair: '헤어',
  nail: '네일',
  lash: '속눈썹·눈썹',
  waxing: '왁싱',
  other: '기타',
};

// 어두운 배경(템플릿 네이비)에서 잘 보이는 색
export const COLORS = ['#6fd0d6', '#5b8cff', '#a77bff', '#e06bf0', '#ff8fa3', '#f5c26b', '#6fd6a8', '#9aa0bd'];
