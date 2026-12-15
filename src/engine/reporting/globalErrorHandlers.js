import { missingSettings } from "../backend/appwriteConfig";
import EngineError from "../errors/EngineError";
import { reporter } from "./reporter";

let installed = false;

export default function installGlobalErrorHandlers(target = globalThis.window) {
  if (installed || !target) return;
  installed = true;
  target.addEventListener("error", (event) => reporter.captureError(event.error ?? new Error(event.message), { area: "app" }));
  target.addEventListener("unhandledrejection", (event) => reporter.captureError(event.reason, { area: "app" }));
  const missing = missingSettings();
  if (missing.length) {
    reporter.captureError(new EngineError("config", { message: `Missing settings: ${missing.join(", ")}` }), { area: "config" });
  }
}
