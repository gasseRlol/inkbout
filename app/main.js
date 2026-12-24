// Inkbout 3D, the copy to hand out: everything it needs is in the game folder next to this file.
const { app, BrowserWindow } = require('electron'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, 'game'), icon = path.join(__dirname, 'icon.ico'), test = (process.argv.find(a => a.startsWith('--nettest=')) || '').slice(10), arg = n => (process.argv.find(a => a.startsWith(`--${n}=`)) || '').slice(n.length + 3);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
app.setAppUserModelId('Inkbout.3D'); app.setPath('userData', path.join(app.getPath('appData'), test ? 'inkbout-3d-test-' + path.basename(test, '.json') : 'inkbout-3d-play'));
const server = http.createServer((q, r) => {
  let file; try { file = path.join(root, path.normalize(decodeURIComponent(q.url.split('?')[0]))) } catch (e) { r.writeHead(400); return r.end() }
  if (!file.startsWith(root + path.sep)) { r.writeHead(403); return r.end() }
  fs.readFile(file, (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(d) });
});
const open = hidden => {
  const w = new BrowserWindow({ width: 1320, height: 900, minWidth: 800, minHeight: 560, show: !hidden, icon, backgroundColor: '#110b1b', title: 'Inkbout', autoHideMenuBar: true, webPreferences: { offscreen: !!hidden, contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false } });
  w.removeMenu(); w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); w.webContents.on('will-navigate', e => e.preventDefault());
  w.webContents.session.setPermissionRequestHandler((c, p, ok) => ok(p === 'pointerLock' || p === 'clipboard-sanitized-write'));
  w.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { w.setFullScreen(!w.isFullScreen()); e.preventDefault() } });
  w.loadURL(`http://127.0.0.1:${server.address().port}/index.html`); return w;
};
if (!test && !app.requestSingleInstanceLock()) app.quit();
else {
  let w; app.on('second-instance', () => { if (w) { if (w.isMinimized()) w.restore(); w.focus() } }); app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => server.listen(0, '127.0.0.1', () => { if (test) require('./nettest.js')(open, test, arg, app); else w = open(false) }));
}
