import { formatTimestamp } from "../../../lib/format";

const AREA_LABELS = {
  sync: "Saving and loading",
  page: "Page",
  app: "App",
  action: "Background task",
  config: "Setup",
  user: "Your report",
};

export const reportDescription = ({ area, at, count }) =>
  [AREA_LABELS[area] ?? area, formatTimestamp(at), count > 1 ? `${count} times` : null].filter(Boolean).join(" · ");
