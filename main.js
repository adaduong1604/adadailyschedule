// Vỏ desktop: chạy nền dưới khay hệ thống để thông báo vẫn đến khi đã đóng cửa sổ
const { app, BrowserWindow, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
let win, tray, quitting = false;

if (!app.requestSingleInstanceLock()) app.quit();
app.setAppUserModelId('com.noel.planner');

const show = () => { win.show(); win.focus(); };

app.whenReady().then(() => {
  win = new BrowserWindow({
    width: 1200, height: 820, autoHideMenuBar: true, backgroundColor: '#06101f',
    webPreferences: { backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' }
  });
  win.loadFile('index.html');
  win.on('close', e => { if (!quitting) { e.preventDefault(); win.hide(); } });

  // Icon khay: chấm tròn đỏ viền vàng, vẽ bằng code nên không cần file ảnh
  const n = 32, buf = Buffer.alloc(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.hypot(x - 15.5, y - 15.5), i = (y * n + x) * 4;
    if (d < 15) buf.set(d < 11 ? [60, 50, 210, 255] : [120, 215, 255, 255], i); // BGRA
  }
  tray = new Tray(nativeImage.createFromBitmap(buf, { width: n, height: n }));
  tray.setToolTip('Noel Planner');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Mở Planner', click: show },
    { label: 'Khởi động cùng máy', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
      click: i => app.setLoginItemSettings({ openAtLogin: i.checked }) },
    { label: 'Thoát', click: () => app.quit() }
  ]));
  tray.on('click', show);
});
app.on('second-instance', () => win && show());
app.on('activate', () => win && show());
app.on('before-quit', () => { quitting = true; });
