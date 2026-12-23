const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');

// 앱 이름이 '시술 주기 관리' → '뷰티 주기 관리' → 'BeautyCycle'로 바뀌었으므로,
// 이전 버전 데이터 폴더가 있으면 그대로 이어서 사용 (기록 유지)
const legacyUserData = ['시술 주기 관리', '뷰티 주기 관리']
  .map((name) => path.join(app.getPath('appData'), name))
  .find((dir) => fs.existsSync(dir));
if (legacyUserData) app.setPath('userData', legacyUserData);

const isDev = process.argv.includes('--dev');

// Windows 알림이 앱 이름으로 표시되도록 설정
app.setAppUserModelId('com.local.skincare-care-cycle');

function createWindow() {
  const win = new BrowserWindow({
    width: 1120,
    height: 780,
    minWidth: 380,
    minHeight: 600,
    title: 'BeautyCycle',
    backgroundColor: '#1f2130',
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });

  // 외부 링크는 기본 브라우저로
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  if (isDev) {
    win.loadURL('http://127.0.0.1:5173');
  } else {
    Menu.setApplicationMenu(null);
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
