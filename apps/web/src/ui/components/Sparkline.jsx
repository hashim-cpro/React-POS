const HEIGHT = 28;
const TOP = 2;

const toPoints = (values, max) =>
  values
    .map((value, index) => {
      const x = values.length > 1 ? (index / (values.length - 1)) * 100 : 100;
      const y = HEIGHT - (max ? (value / max) * (HEIGHT - TOP) : 0);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

const LINE = "fill-none stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round] [vector-effect:non-scaling-stroke]";

export default function Sparkline({ values, comparison }) {
  const max = Math.max(0, ...values, ...(comparison ?? []));
  return (
    <svg className="mt-2.5 block h-7 w-full overflow-visible" viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
      {comparison && <polyline className={`${LINE} stroke-chart-6 [stroke-dasharray:3_3]`} points={toPoints(comparison, max)} />}
      <polyline className={`${LINE} stroke-chart-1`} points={toPoints(values, max)} />
    </svg>
  );
}
