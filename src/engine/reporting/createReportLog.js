import jsonStore from "../storage/jsonStore";

export const REPORT_LIMIT = 50;
const LOG_KEY = "orderup-reports";

const fingerprint = ({ area, kind, message }) => `${area}|${kind}|${message}`;

export default function createReportLog(storage, limit = REPORT_LIMIT) {
  const store = jsonStore(storage, LOG_KEY);
  let reports = Array.isArray(store.read()) ? store.read() : [];
  const listeners = new Set();

  const commit = (next) => {
    reports = next.slice(0, limit);
    try {
      store.write(reports);
    } catch {
      reports = reports.slice(0, Math.ceil(limit / 2));
    }
    listeners.forEach((listener) => listener());
  };

  return {
    list: () => reports,
    unsent: () => reports.filter((report) => !report.sent),
    add(entry) {
      const existing = entry.area !== "user" && reports.find((report) => !report.sent && fingerprint(report) === fingerprint(entry));
      if (existing) {
        commit(reports.map((report) => (report === existing ? { ...report, at: entry.at, count: report.count + 1 } : report)));
        return existing.id;
      }
      commit([{ ...entry, count: 1, sent: false }, ...reports]);
      return entry.id;
    },
    markSent: (ids) => commit(reports.map((report) => (ids.includes(report.id) ? { ...report, sent: true } : report))),
    clear: () => commit([]),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
