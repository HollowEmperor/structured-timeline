const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('DesktopEdgeAPI', {
  setMode: (mode, boundsPatch) => ipcRenderer.invoke('edge:set-mode', { mode, boundsPatch }),
  setIgnoreMouse: (ignore) => ipcRenderer.send('edge:ignore-mouse', Boolean(ignore)),
  captureScreenshot: () => ipcRenderer.invoke('edge:capture-screenshot'),
  getDesktopSources: () => ipcRenderer.invoke('edge:get-desktop-sources'),
  saveBinaryCapture: (kind, base64Data, ext, label) =>
    ipcRenderer.invoke('edge:save-binary-capture', { kind, base64Data, ext, label }),
  pushCaptureToServer: (payload) => ipcRenderer.invoke('edge:push-capture', payload),
  getTopicsCatalog: () => ipcRenderer.invoke('edge:get-topics'),
  openMainWindow: () => ipcRenderer.send('edge:open-main'),
  onCommand: (handler) => {
    if (typeof handler !== 'function') return;
    ipcRenderer.on('edge:command', (_e, payload) => handler(payload));
  },
});
