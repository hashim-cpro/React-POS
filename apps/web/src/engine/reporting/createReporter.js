import { describeError } from "../errors/classifyError";
import createReportLog from "./createReportLog";
import scrub, { scrubContext } from "./scrub";

const UPLOAD_DELAY = 3000;
const DETAIL_LIMIT = 2000;

export default function createReporter({ storage, send, canSend, now, createId, location, timers = globalThis }) {
  const log = createReportLog(storage);
  let userId = null;
  let timer;
  let uploading = false;

  const upload = async () => {
    if (uploading || !userId || !canSend()) return;
    uploading = true;
    const sentIds = [];
    for (const report of log.unsent()) {
      try {
        await send(userId, report);
        sentIds.push(report.id);
      } catch {
        break;
      }
    }
    if (sentIds.length) log.markSent(sentIds);
    uploading = false;
  };

  const scheduleUpload = () => {
    timers.clearTimeout(timer);
    timer = timers.setTimeout(upload, UPLOAD_DELAY);
  };

  const record = (entry) => {
    const id = log.add({ id: createId(), at: now(), page: location()?.pathname ?? "", ...entry });
    scheduleUpload();
    return id;
  };

  const captureError = (error, { area = "app", context } = {}) => {
    try {
      const { kind, message, detail } = describeError(error);
      const stack = error?.stack ?? error?.cause?.stack ?? "";
      return record({
        area,
        kind,
        message: scrub(kind === "unknown" ? error?.message ?? message : message),
        detail: scrub(`${detail}\n${stack}`.trim()).slice(0, DETAIL_LIMIT),
        context: scrubContext(context),
      });
    } catch {
      return undefined;
    }
  };

  const submitUserReport = ({ message, includeRecent }) => {
    const recent = includeRecent ? log.list().filter((report) => report.area !== "user").slice(0, 10) : [];
    const id = record({
      area: "user",
      kind: "feedback",
      message: scrub(message).slice(0, 1000),
      detail: "",
      context: { recent: recent.map(({ area, kind, message: text, at }) => `${at} ${area}/${kind}: ${text}`).join("\n") },
    });
    timers.clearTimeout(timer);
    upload();
    return id;
  };

  const setUser = (id) => {
    if (id === userId) return;
    userId = id;
    if (id) scheduleUpload();
  };

  return {
    captureError,
    submitUserReport,
    setUser,
    upload,
    listReports: log.list,
    clearReports: log.clear,
    subscribeReports: log.subscribe,
  };
}
