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
 * - iPhone: 서비스워커가 ./calendar.ics?data=... 요청에 text/calendar로 응답하므로
 *   그 주소로 이동하면 캘린더 '추가' 화면이 바로 뜬다. (blob 주소는 홈 화면 앱에서 멈춤)
 *   서비스워커가 아직 없으면 공유 시트로 파일을 넘긴다('파일에 저장' → 파일 앱에서 '모두 추가').
 * - PC: 다운로드
 */
export function openCalendarFile(filename: string, ics: string) {
  if (isIOS) {
    if (navigator.serviceWorker?.controller) {
      location.href = './calendar.ics?data=' + encodeURIComponent(ics);
      return;
    }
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
