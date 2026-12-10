const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('StructuredDesktopEdge', {
  isDesktopApp: true,
  getEnabled: () => ipcRenderer.invoke('desktop-edge:get-enabled'),
  setEnabled: (enabled) => ipcRenderer.invoke('desktop-edge:set-enabled', Boolean(enabled)),
  toggleDrawer: () => ipcRenderer.send('desktop-edge:toggle-drawer'),
  onStateChanged: (handler) => {
    if (typeof handler !== 'function') return;
    ipcRenderer.on('desktop-edge:state', (_e, payload) => handler(payload));
  },
});
