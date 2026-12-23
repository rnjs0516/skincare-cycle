import { isIOS } from './env';

/**
 * 파일 저장.
 * - PC(Electron·브라우저): 다운로드 (Electron은 저장 대화상자)
 * - iPhone: 공유 시트 → '파일에 저장' 등
 */
export function downloadText(filename: string, text: string, mime: string) {
  if (isIOS && typeof navigator.canShare === 'function') {
    const file = new File([text], filename, { type: mime });
    if (navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).catch(() => {});
      return;
    }
  }
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * 캘린더 파일(.ics) 열기.
 * - iPhone: 홈 화면 앱에서는 blob 주소를 새 창으로 열면 빈 화면에서 멈추므로,
 *   공유 시트로 파일을 넘긴다('파일에 저장' 후 파일 앱에서 열면 캘린더 '모두 추가').
 *   공유를 못 쓰면 data: 주소로 직접 연다.
 * - PC: 다운로드
 */
export function openCalendarFile(filename: string, ics: string) {
  if (isIOS) {
    const file = new File([ics], filename, { type: 'text/calendar' });
    if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).catch(() => {});
    } else {
      location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    }
    return;
  }
  downloadText(filename, ics, 'text/calendar');
}

export function readTextFile(file: File): Promise<string> {
  return file.text();
}
