/** 실행 환경 판별 */
export const isElectron = navigator.userAgent.includes('Electron');

export const isIOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** 홈 화면에 추가해서 앱처럼 실행 중인지 */
export const isStandalone =
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
