export default function ColumnGrip({ visible = true }) {
  return (
    <span aria-hidden="true" className="w-3 shrink-0 font-sans text-xs font-bold leading-none tracking-[-2px] text-text-placeholder">
      {visible ? "⋮⋮" : ""}
    </span>
  );
}
