export default function Slider({ label, min, max, step, value, valueText, ticks, onChange }) {
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <div className="w-full min-w-[min(calc(260px*var(--fs-ui)),100%)] md:w-auto">
      <div className="relative flex h-[18px] items-center">
        <span className="absolute inset-x-0 h-1 rounded-sm bg-border" aria-hidden="true" />
        <span className="absolute left-0 h-1 rounded-sm bg-accent" style={{ width: `${percent}%` }} aria-hidden="true" />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={label}
          aria-valuetext={valueText}
          onChange={(event) => onChange(Number(event.target.value))}
          className="peer absolute inset-0 z-[1] w-full cursor-pointer opacity-0"
        />
        <span
          className="absolute -ml-[9px] h-[18px] w-[18px] rounded-full border-2 border-accent bg-surface peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus"
          style={{ left: `${percent}%` }}
          aria-hidden="true"
        />
      </div>
      {ticks && (
        <div className="mt-1.5 flex justify-between font-sans text-[calc(11px*var(--fs-ui))] leading-[calc(14px*var(--fs-ui))] text-text-muted" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      )}
    </div>
  );
}
