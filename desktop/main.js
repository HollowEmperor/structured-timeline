import {
  app,
  BrowserWindow,
  desktopCapturer,
  globalShortcut,
  ipcMain,
  Menu,
  nativeTheme,
  screen,
  shell,
  Tray,
} from 'electron';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_ID = 'com.hollowemperor.structuredtimeline';
const FIXED_PORT = 38471;
const IS_CAPTURE_VERIFY = Boolean(process.env.STRUCTURED_CAPTURE_PATH);
const CAPTURES_DIR = path.join(os.homedir(), '.structured-timeline', 'captures');
const DESKTOP_PREFS_PATH = path.join(os.homedir(), '.structured-timeline', 'desktop-prefs.json');

app.setName('Structured Timeline');
app.setAppUserModelId(APP_ID);

let mainWindow = null;
let edgeWindow = null;
let tray = null;
let serverInstance = null;
let serverUrl = null;
let isQuitting = false;
let edgeOverlayEnabled = true;

function loadDesktopPrefs() {
  try {
    if (fs.existsSync(DESKTOP_PREFS_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(DESKTOP_PREFS_PATH, 'utf8'));
      if (typeof parsed?.edgeOverlayEnabled === 'boolean') {
        edgeOverlayEnabled = parsed.edgeOverlayEnabled;
      }
    }
  } catch (_) {}
}

function saveDesktopPrefs() {
  try {
    fs.mkdirSync(path.dirname(DESKTOP_PREFS_PATH), { recursive: true });
    fs.writeFileSync(DESKTOP_PREFS_PATH, JSON.stringify({ edgeOverlayEnabled }, null, 2), 'utf8');
  } catch (_) {}
}

function setDesktopEdgeEnabled(nextEnabled, { openDrawer = false } = {}) {
  edgeOverlayEnabled = Boolean(nextEnabled);
  saveDesktopPrefs();
  if (!IS_CAPTURE_VERIFY) {
    if (edgeOverlayEnabled) {
      createEdgeOverlayWindow();
      if (openDrawer) {
        setTimeout(() => {
          edgeWindow?.webContents.send('edge:command', { action: 'toggle-drawer' });
        }, 120);
      }
    } else if (edgeWindow && !edgeWindow.isDestroyed()) {
      edgeWindow.close();
      edgeWindow = null;
    }
  }
  try {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('desktop-edge:state', { enabled: edgeOverlayEnabled });
    }
  } catch (_) {}
  return { enabled: edgeOverlayEnabled };
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function startLocalServer() {
  return new Promise((resolve, reject) => {
    const expressApp = createApp();
    const tryListen = (port) => {
      const srv = expressApp.listen(port, '127.0.0.1', () => {
        const addr = srv.address();
        resolve({ srv, url: `http://127.0.0.1:${addr.port}` });
      });
      srv.on('error', (err) => {
        if (err.code === 'EADDRINUSE' && port !== 0) {
          tryListen(0);
        } else {
          reject(err);
        }
      });
    };
    tryListen(FIXED_PORT);
  });
}

async function createMainWindow() {
  nativeTheme.themeSource = 'dark';

  if (!serverInstance) {
    const started = await startLocalServer();
    serverInstance = started.srv;
    serverUrl = started.url;
  }

  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 960,
    minHeight: 680,
    title: 'Structured • Visual Day Timeline',
    backgroundColor: '#202734',
    icon: path.join(__dirname, 'app-icon.ico'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload-main.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://127.0.0.1:') || url.startsWith('http://localhost:')) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.once('ready-to-show', () => {
    if (!process.env.STRUCTURED_CAPTURE_PATH) {
      mainWindow.show();
    }
  });

  if (process.env.STRUCTURED_CAPTURE_PATH) {
    mainWindow.webContents.on('console-message', (_e, level, msg, line) => {
      console.log(`[ElectronConsole lvl=${level} L${line}] ${msg}`);
    });
    mainWindow.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const img = await mainWindow.webContents.capturePage();
          const fs = await import('node:fs');
          fs.writeFileSync(process.env.STRUCTURED_CAPTURE_PATH, img.toPNG());
          console.log('[VerifyCapture] Saved screenshot:', process.env.STRUCTURED_CAPTURE_PATH);
        } catch (err) {
          console.error('[VerifyCapture] Error:', err);
        } finally {
          app.quit();
        }
      }, 1500);
    });
    mainWindow.showInactive();
  }

  mainWindow.on('close', (e) => {
    if (!IS_CAPTURE_VERIFY && !isQuitting && tray) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  await mainWindow.loadURL(serverUrl);
}

function getDockedEdgeBounds() {
  const { workArea } = screen.getPrimaryDisplay();
  return {
    x: workArea.x + workArea.width - 16,
    y: workArea.y + Math.round(workArea.height * 0.34),
    width: 16,
    height: 120,
  };
}

function createEdgeOverlayWindow() {
  if (IS_CAPTURE_VERIFY || edgeWindow) return edgeWindow;
  const docked = getDockedEdgeBounds();
  edgeWindow = new BrowserWindow({
    x: docked.x,
    y: docked.y,
    width: docked.width,
    height: docked.height,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    focusable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload-overlay.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  edgeWindow.setAlwaysOnTop(true, 'screen-saver');
  edgeWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  edgeWindow.loadFile(path.join(__dirname, 'edge-overlay.html'));
  edgeWindow.on('closed', () => {
    edgeWindow = null;
  });
  return edgeWindow;
}

function ensureSystemTray() {
  if (IS_CAPTURE_VERIFY || tray) return tray;
  tray = new Tray(path.join(__dirname, 'app-icon.png'));
  tray.setToolTip('Structured Timeline • Edge Panel & Extension Bridge');
  const menu = Menu.buildFromTemplate([
    {
      label: 'Open Structured Timeline',
      click: () => {
        if (!mainWindow) void createMainWindow();
        else {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: 'Toggle System Edge Panel (Ctrl+Shift+Space)',
      click: () => {
        if (!edgeOverlayEnabled) {
          setDesktopEdgeEnabled(true, { openDrawer: true });
          return;
        }
        if (!edgeWindow) createEdgeOverlayWindow();
        edgeWindow?.webContents.send('edge:command', { action: 'toggle-drawer' });
      },
    },
    { type: 'separator' },
    {
      label: 'Quit Structured Timeline',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(menu);
  tray.on('double-click', () => {
    if (!mainWindow) void createMainWindow();
    else {
      mainWindow.show();
      mainWindow.focus();
    }
  });
  return tray;
}

function registerEdgeIpcHandlers() {
  ipcMain.handle('desktop-edge:get-enabled', () => ({ enabled: edgeOverlayEnabled }));
  ipcMain.handle('desktop-edge:set-enabled', (_e, enabled) => setDesktopEdgeEnabled(enabled));
  ipcMain.on('desktop-edge:toggle-drawer', () => {
    if (!edgeOverlayEnabled) {
      setDesktopEdgeEnabled(true, { openDrawer: true });
      return;
    }
    if (!edgeWindow) createEdgeOverlayWindow();
    edgeWindow?.webContents.send('edge:command', { action: 'toggle-drawer' });
  });

  ipcMain.handle('edge:set-mode', (_e, { mode }) => {
    if (!edgeWindow) return false;
    if (mode === 'docked') {
      edgeWindow.setIgnoreMouseEvents(false);
      edgeWindow.setFocusable(false);
      edgeWindow.setBounds(getDockedEdgeBounds());
    } else {
      const { workArea } = screen.getPrimaryDisplay();
      edgeWindow.setBounds(workArea);
      edgeWindow.setFocusable(mode !== 'bubble');
      edgeWindow.setIgnoreMouseEvents(false);
      if (mode === 'drawer' || mode === 'sketch') {
        edgeWindow.focus();
      }
    }
    return true;
  });

  ipcMain.on('edge:ignore-mouse', (_e, ignore) => {
    if (!edgeWindow) return;
    if (ignore) {
      edgeWindow.setIgnoreMouseEvents(true, { forward: true });
    } else {
      edgeWindow.setIgnoreMouseEvents(false);
    }
  });

  ipcMain.on('edge:open-main', () => {
    if (!mainWindow) void createMainWindow();
    else {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  ipcMain.handle('edge:get-desktop-sources', async () => {
    const sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 1, height: 1 } });
    return sources.map((s) => ({ id: s.id, name: s.name }));
  });

  ipcMain.handle('edge:get-topics', async () => {
    if (!serverUrl) return { catalog: [] };
    const r = await fetch(`${serverUrl}/api/extension/topics`);
    return r.ok ? r.json() : { catalog: [] };
  });

  ipcMain.handle('edge:push-capture', async (_e, { route, body }) => {
    if (!serverUrl) return { ok: false };
    const targetRoute = route === '/api/extension/resources' ? '/api/extension/resources' : '/api/spatial/capture';
    const r = await fetch(`${serverUrl}${targetRoute}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
    return r.ok ? r.json() : { ok: false };
  });

  ipcMain.handle('edge:save-binary-capture', async (_e, { kind, base64Data, ext, label }) => {
    fs.mkdirSync(CAPTURES_DIR, { recursive: true });
    const safeExt = String(ext || 'png').replace(/[^a-z0-9]/gi, '');
    const filename = `${kind || 'capture'}-${Date.now()}.${safeExt}`;
    const filePath = path.join(CAPTURES_DIR, filename);
    fs.writeFileSync(filePath, Buffer.from(base64Data || '', 'base64'));
    if (serverUrl) {
      await fetch(`${serverUrl}/api/spatial/capture`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: label || filename,
          note: filePath,
          tag: kind === 'record' ? 'Recording' : kind === 'audio' ? 'Voice Memo' : kind === 'sketch' ? 'Sketch' : 'Screenshot',
        }),
      }).catch(() => {});
    }
    return { ok: true, filename, filePath };
  });

  ipcMain.handle('edge:capture-screenshot', async () => {
    if (edgeWindow) edgeWindow.hide();
    await new Promise((r) => setTimeout(r, 90));
    try {
      const { size } = screen.getPrimaryDisplay();
      const sources = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: { width: size.width, height: size.height },
      });
      if (!sources[0]) return { ok: false };
      fs.mkdirSync(CAPTURES_DIR, { recursive: true });
      const filename = `screenshot-${Date.now()}.png`;
      const filePath = path.join(CAPTURES_DIR, filename);
      fs.writeFileSync(filePath, sources[0].thumbnail.toPNG());
      if (serverUrl) {
        await fetch(`${serverUrl}/api/spatial/capture`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: `Desktop Screenshot (${filename})`,
            note: filePath,
            tag: 'Screenshot',
          }),
        }).catch(() => {});
      }
      return { ok: true, filename, filePath };
    } finally {
      if (edgeWindow) edgeWindow.showInactive();
    }
  });
}

app.whenReady().then(async () => {
  if (!gotLock) return;
  loadDesktopPrefs();
  if (!IS_CAPTURE_VERIFY) {
    registerEdgeIpcHandlers();
  }
  await createMainWindow();
  if (!IS_CAPTURE_VERIFY) {
    ensureSystemTray();
    if (edgeOverlayEnabled) {
      createEdgeOverlayWindow();
    }
    globalShortcut.register('CommandOrControl+Shift+Space', () => {
      if (!edgeOverlayEnabled) {
        setDesktopEdgeEnabled(true, { openDrawer: true });
        return;
      }
      if (!edgeWindow) createEdgeOverlayWindow();
      edgeWindow?.webContents.send('edge:command', { action: 'toggle-drawer' });
    });
  }

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createMainWindow();
    } else if (mainWindow) {
      mainWindow.show();
    }
  });
});

app.on('before-quit', () => {
  isQuitting = true;
  try {
    globalShortcut.unregisterAll();
  } catch (_) {}
});

app.on('window-all-closed', () => {
  if (!IS_CAPTURE_VERIFY && tray && !isQuitting) return;
  if (serverInstance) {
    try {
      serverInstance.close();
    } catch (_) {}
    serverInstance = null;
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
