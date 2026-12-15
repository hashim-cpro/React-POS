import { BrowserWindow } from "electron";

const RECEIPT_WIDTH_MICRONS = 80000;
const RECEIPT_HEIGHT_MICRONS = 297000;

export const printReceipt = async (html: string, printer: string): Promise<void> => {
  const window = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
  try {
    await window.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
    await new Promise<void>((resolve, reject) =>
      window.webContents.print(
        {
          silent: Boolean(printer),
          ...(printer ? { deviceName: printer } : {}),
          margins: { marginType: "none" },
          pageSize: { width: RECEIPT_WIDTH_MICRONS, height: RECEIPT_HEIGHT_MICRONS },
        },
        (success, reason) => (success ? resolve() : reject(new Error(reason))),
      ),
    );
  } finally {
    window.destroy();
  }
};
