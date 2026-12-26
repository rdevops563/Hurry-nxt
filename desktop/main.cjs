const { app, BrowserWindow, ipcMain, shell, desktopCapturer, dialog, nativeImage } = require('electron');
const path = require('node:path');
const { spawn } = require('node:child_process');
let win;
function createWindow() {
  win = new BrowserWindow({ width: 1120, height: 780, minWidth: 760, minHeight: 600, backgroundColor: '#080d18', title: 'HURRY AI', webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  win.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
ipcMain.handle('hurry:open-url', async (_event, url) => {
  try { const parsed = new URL(String(url)); if (!['https:', 'http:'].includes(parsed.protocol)) return { ok: false }; await shell.openExternal(parsed.toString()); return { ok: true }; }
  catch { return { ok: false }; }
});
ipcMain.handle('hurry:open-app', async (_event, appName) => {
  const allowed = { notepad: 'notepad.exe', calculator: 'calc.exe', paint: 'mspaint.exe', explorer: 'explorer.exe' };
  const command = allowed[String(appName).toLowerCase()];
  if (!command) return { ok: false, message: 'App is not in the safe allowlist.' };
  try { const child = spawn(command, [], { detached: true, stdio: 'ignore' }); child.unref(); return { ok: true }; }
  catch { return { ok: false, message: 'Could not launch app.' }; }
});


// Screen capture is user-triggered and opens a save dialog. No background screenshots.
ipcMain.handle('hurry:capture-screen', async () => {
  try {
    const sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 1920, height: 1080 } });
    const source = sources[0];
    if (!source || source.thumbnail.isEmpty()) return { ok: false, message: 'No screen source available.' };
    const dataUrl = source.thumbnail.toDataURL();
    const choice = await dialog.showSaveDialog(win, {
      title: 'Save HURRY screen capture',
      defaultPath: `HURRY-screen-${new Date().toISOString().replace(/[:.]/g, '-')}.png`,
      filters: [{ name: 'PNG image', extensions: ['png'] }]
    });
    if (choice.canceled || !choice.filePath) return { ok: false, canceled: true };
    const fs = require('node:fs');
    fs.writeFileSync(choice.filePath, nativeImage.createFromDataURL(dataUrl).toPNG());
    return { ok: true, dataUrl, filePath: choice.filePath };
  } catch (error) { return { ok: false, message: error.message || 'Screen capture failed.' }; }
});

ipcMain.handle('hurry:system-info', async () => {
  const os = require('node:os');
  return {
    platform: process.platform,
    release: os.release(),
    totalMemory: os.totalmem(),
    freeMemory: os.freemem(),
    cpus: os.cpus().length,
    hostname: os.hostname()
  };
});
