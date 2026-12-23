import type { Category, Interval } from './types';


const w = (n: number): Interval => ({ n, unit: 'week' });
const m = (n: number): Interval => ({ n, unit: 'month' });

export interface Preset {
  key: string;
  name: string;
  category: Category;
  min: Interval;
  max: Interval;
  targetSessions?: number;
  maintenance?: Interval;
  note: string;
}

/**
 * 일반적으로 알려진 참고 간격. 개인 상태·제품·시술 강도에 따라 다르므로
 * 실제 주기는 시술받은 병원의 안내를 따르도록 앱에서 안내한다.
 */
export const PRESETS: Preset[] = [
  { key: 'ulthera', name: '울쎄라', category: 'lifting', min: m(6), max: m(12), note: '초음파 리프팅. 보통 6~12개월 간격' },
  { key: 'thermage', name: '써마지', category: 'lifting', min: m(6), max: m(12), note: '고주파 리프팅. 보통 1년 내외 간격' },
  { key: 'shrink', name: '슈링크', category: 'lifting', min: w(4), max: m(3), note: '초음파 리프팅. 보통 1~3개월 간격' },
  { key: 'inmode', name: '인모드', category: 'lifting', min: w(2), max: w(4), targetSessions: 3, maintenance: m(3), note: '2~4주 간격 3회 후 유지 관리' },
  { key: 'jaw-botox', name: '턱보톡스', category: 'botox', min: m(3), max: m(6), note: '사각턱(교근) 보톡스. 보통 3~6개월 간격' },
  { key: 'salivary-botox', name: '침샘보톡스', category: 'botox', min: m(3), max: m(6), note: '침샘(이하선·악하선) 보톡스. 보통 3~6개월 간격' },
  { key: 'skin-botox', name: '스킨보톡스', category: 'botox', min: m(2), max: m(3), note: '보통 2~3개월 간격' },
  { key: 'trap-botox', name: '승모근보톡스', category: 'botox', min: m(3), max: m(6), note: '보통 3~6개월 간격' },
  { key: 'laser-hair', name: '레이저제모', category: 'laser', min: w(4), max: w(6), targetSessions: 5, note: '부위별로 따로 등록하세요. 보통 4~6주 간격 5회 이상' },
  { key: 'pico', name: '피코토닝', category: 'laser', min: w(1), max: w(2), targetSessions: 10, note: '보통 1~2주 간격 10회 내외' },
  { key: 'rejuran', name: '리쥬란', category: 'booster', min: w(2), max: w(4), targetSessions: 3, maintenance: m(6), note: '2~4주 간격 3회 후 6개월마다 유지' },
  { key: 'filler', name: '필러', category: 'filler', min: m(6), max: m(12), note: '부위·제품에 따라 6~12개월 이상' },
];

export const CATEGORY_LABELS: Record<Category, string> = {
  lifting: '리프팅',
  botox: '보톡스',
  laser: '레이저',
  filler: '필러',
  booster: '스킨부스터',
  skin: '피부관리',
  other: '기타',
};

// 어두운 배경(템플릿 네이비)에서 잘 보이는 색
export const COLORS = ['#6fd0d6', '#5b8cff', '#a77bff', '#e06bf0', '#ff8fa3', '#f5c26b', '#6fd6a8', '#9aa0bd'];
