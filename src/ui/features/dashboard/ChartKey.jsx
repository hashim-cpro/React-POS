export default function ChartKey({ color, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-sans text-caption text-text-muted">
      <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: color }} aria-hidden="true" />
      {label}
    </span>
  );
}
