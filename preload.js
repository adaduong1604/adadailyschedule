const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('shop', {
  probe: (url, variant) => ipcRenderer.invoke('shop:probe', url, variant),
  pick: url => ipcRenderer.invoke('shop:pick', url)
});
