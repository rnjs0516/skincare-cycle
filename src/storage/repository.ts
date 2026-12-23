import { todayKey } from '../domain/date';
import { createSampleData } from '../domain/sample';
import type { AppData } from '../domain/types';
import { parseAppData } from '../domain/validate';

/**
 * 저장소 추상화. 지금은 localStorage(Electron·브라우저 공통)를 쓰고,
 * 모바일로 옮길 때 Capacitor Preferences/SQLite 구현으로 교체한다.
 */
export interface Repository {
  load(): AppData;
  save(data: AppData): void;
}

const KEY = 'skincare-care/v1';

export const localRepository: Repository = {
  load() {
    const raw = localStorage.getItem(KEY);
    if (!raw) return createSampleData(todayKey());
    try {
      return parseAppData(JSON.parse(raw));
    } catch {
      // 손상된 데이터는 덮어쓰기 전에 따로 보관
      localStorage.setItem(`${KEY}.corrupt.${Date.now()}`, raw);
      return createSampleData(todayKey());
    }
  },
  save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  },
};
