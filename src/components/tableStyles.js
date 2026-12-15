export const densityCells = {
  compact: "h-row-compact px-3 text-table-sm",
  comfortable: "h-row-comfortable px-4 text-table",
};

export const densityHeads = {
  compact: "px-3",
  comfortable: "px-4",
};

export const CHECK_WIDTH = 40;
export const GROUP_ROW_HEIGHT = 38;
export const HEADER_TOP = "top-[calc(16px*var(--fs-table)+21px)]";

const CURSOR_SHADOWS = {
  first: "shadow-[inset_2px_2px_0_var(--focus),inset_0_-2px_0_var(--focus)]",
  middle: "shadow-[inset_0_2px_0_var(--focus),inset_0_-2px_0_var(--focus)]",
  last: "shadow-[inset_-2px_2px_0_var(--focus),inset_0_-2px_0_var(--focus)]",
  firstEdge: "shadow-[inset_2px_2px_0_var(--focus),inset_0_-2px_0_var(--focus),1px_0_0_var(--border-strong)]",
  middleEdge: "shadow-[inset_0_2px_0_var(--focus),inset_0_-2px_0_var(--focus),1px_0_0_var(--border-strong)]",
};

const EDGE_SHADOW = "shadow-[1px_0_0_var(--border-strong)]";

export const cellShadow = ({ cursor, position, edge }) => {
  if (!cursor) return edge ? EDGE_SHADOW : "";
  if (edge) return position === "first" ? CURSOR_SHADOWS.firstEdge : CURSOR_SHADOWS.middleEdge;
  return CURSOR_SHADOWS[position];
};

export const rowTones = {
  default: "",
  upcoming: "!bg-info-soft !text-info-text",
  dim: "!text-text-muted",
  new: "animate-flash",
};

export const pinnedBackground = (selected) =>
  selected ? "bg-accent-soft" : "bg-surface group-hover/row:[background:linear-gradient(var(--accent-ghost),var(--accent-ghost)),var(--surface)]";

export const flowingBackground = (selected) => (selected ? "bg-accent-soft" : "group-hover/row:bg-accent-ghost");
