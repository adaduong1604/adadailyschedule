// Vỏ desktop: chạy nền dưới khay hệ thống để thông báo vẫn đến khi đã đóng cửa sổ
const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, session, shell } = require('electron');
const grabProduct = require('./grab.js');
const path = require('path');
let win, tray, quitting = false;

if (!app.requestSingleInstanceLock()) app.quit();
app.setAppUserModelId('com.noel.planner');

const show = () => { win.show(); win.focus(); };
const isWeb = u => /^https?:\/\//i.test(String(u));
const fromPlanner = e => e.sender === win.webContents;

// Cửa sổ riêng cho trang bán hàng: không có quyền gì với máy, nhớ phiên đăng nhập bạn tự nhập
function shopWindow(visible) {
  const w = new BrowserWindow({ show: visible, width: 1200, height: 850, autoHideMenuBar: true,
    webPreferences: { partition: 'persist:shop', sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false } });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e, url) => { if (!isWeb(url)) e.preventDefault(); });
  w.webContents.setAudioMuted(true);
  return w;
}
let queue = Promise.resolve();
// Bấm lại đúng các phân loại đã lưu (chỉ bấm nút có chữ trùng khớp tên phân loại)
function chooseVariant(names) {
  for (const name of names) {
    const el = [...document.querySelectorAll('button,[role="radio"],[role="option"],label,li')]
      .find(e => (e.textContent.trim() || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ') === name);
    const on = el && (['aria-checked', 'aria-pressed', 'aria-selected'].some(a => el.getAttribute(a) === 'true')
      || /(^|[\s_-])(selected|checked)($|[\s_-])/i.test(el.getAttribute('class') || ''));
    if (el && !on) el.click();
  }
}
async function probe(url, names) {
  const w = shopWindow(false);
  let last = null;
  try {
    w.loadURL(url).catch(() => {});
    // Trang bán hàng thường vẽ giá sau khi tải, nên thử lại trong khoảng 20 giây
    for (let i = 0; i < 10; i++) {
      await new Promise(r => setTimeout(r, 2000));
      if (names.length) {
        await w.webContents.executeJavaScript(`(${chooseVariant})(${JSON.stringify(names)})`).catch(() => {});
        await new Promise(r => setTimeout(r, 1000));
      }
      const r = await w.webContents.executeJavaScript(`(${grabProduct})()`).catch(() => null);
      if (!r || /login|verify|captcha/i.test(r.url)) continue;
      // Chỉ nhận giá khi đúng phân loại đã lưu đang được chọn
      if (r.price > 0 && names.every(n => r.variant.includes(n))) return r;
      last = r;
    }
    return last?.range ? last : null;
  } finally { w.destroy(); }
}
ipcMain.handle('shop:probe', (e, url, variant) => {
  if (!fromPlanner(e) || !isWeb(url)) return null;
  const names = (Array.isArray(variant) ? variant : []).slice(0, 4).map(String);
  const job = queue.then(() => probe(url, names));
  queue = job.catch(() => {});
  return job;
});
// Người dùng tự chọn phân loại trong cửa sổ hiện ra; lấy giá đọc được ngay trước khi đóng
ipcMain.handle('shop:pick', (e, url) => {
  if (!fromPlanner(e) || !isWeb(url)) return null;
  return new Promise(done => {
    const w = shopWindow(true);
    let last = null;
    const timer = setInterval(async () => {
      if (w.isDestroyed()) return;
      const r = await w.webContents.executeJavaScript(`(${grabProduct})()`).catch(() => null);
      if (r && !/login|verify|captcha/i.test(r.url)) last = r;
    }, 1000);
    w.on('closed', () => { clearInterval(timer); done(last); });
    w.loadURL(url).catch(() => {});
  });
});

app.whenReady().then(() => {
  win = new BrowserWindow({
    width: 1200, height: 820, autoHideMenuBar: true, backgroundColor: '#06101f',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' }
  });
  const shopSession = session.fromPartition('persist:shop');
  shopSession.setPermissionRequestHandler((wc, permission, cb) => cb(false));
  shopSession.on('will-download', e => e.preventDefault());
  // Link "Xem nơi bán" mở bằng trình duyệt mặc định
  win.webContents.setWindowOpenHandler(({ url }) => { if (isWeb(url)) shell.openExternal(url); return { action: 'deny' }; });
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
