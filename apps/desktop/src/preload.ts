import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("orderupDesktop", {
  hub: () => ipcRenderer.invoke("hub:connect"),
  settings: () => ipcRenderer.invoke("settings:get"),
  saveSettings: (settings: unknown) => ipcRenderer.invoke("settings:save", settings),
  printers: () => ipcRenderer.invoke("printers:list"),
  printReceipt: (html: string) => ipcRenderer.invoke("receipt:print", html),
});
