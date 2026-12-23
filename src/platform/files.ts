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
 * iPhone은 .ics를 열면 '캘린더에 추가' 화면이 뜨므로 다운로드 대신 새 창으로 연다.
 */
export function openCalendarFile(filename: string, ics: string) {
  if (isIOS) {
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return;
  }
  downloadText(filename, ics, 'text/calendar');
}

export function readTextFile(file: File): Promise<string> {
  return file.text();
}
