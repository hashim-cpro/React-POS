import { BrowserWindow, app, ipcMain } from "electron";
import { join } from "node:path";
import { chooseHub, healthProbe } from "./hub.ts";
import { printReceipt } from "./printing.ts";
import { APP_SCHEME, registerScheme, serveWebApp } from "./protocol.ts";
import { loadSettings, saveSettings } from "./settings.ts";

const PROBE_TIMEOUT_MS = 1500;
const devUrl = process.env["ORDERUP_DEV_URL"];
const webRoot = app.isPackaged ? join(process.resourcesPath, "web") : join(__dirname, "..", "..", "web", "dist");
const settingsFolder = () => app.getPath("userData");

const createWindow = () => {
  const window = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 360,
    show: false,
    webPreferences: { preload: join(__dirname, "preload.cjs"), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  window.once("ready-to-show", () => window.show());
  void window.loadURL(devUrl ?? `${APP_SCHEME}://orderup/`);
  return window;
};

const registerHandlers = () => {
  ipcMain.handle("settings:get", () => loadSettings(settingsFolder()));
  ipcMain.handle("settings:save", (_, settings: unknown) => saveSettings(settingsFolder(), settings));
  ipcMain.handle("hub:connect", async () => chooseHub(await loadSettings(settingsFolder()), healthProbe(PROBE_TIMEOUT_MS)));
  ipcMain.handle("printers:list", (event) => event.sender.getPrintersAsync());
  ipcMain.handle("receipt:print", async (_, html: string) => printReceipt(html, (await loadSettings(settingsFolder())).printer));
};

registerScheme();

if (!app.requestSingleInstanceLock()) app.quit();

app.on("second-instance", () => BrowserWindow.getAllWindows()[0]?.focus());
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

void app.whenReady().then(() => {
  serveWebApp(webRoot);
  registerHandlers();
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
