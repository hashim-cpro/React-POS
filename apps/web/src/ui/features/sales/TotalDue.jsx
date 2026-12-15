import Money from "../../components/Money";

export default function TotalDue({ label, value }) {
  return (
    <div className="mb-2 mt-1 flex items-baseline justify-between gap-3">
      <span className="font-sans text-cart-label text-text">{label}</span>
      <Money
        value={value}
        tone="plain"
        symbolClassName="mr-1.5 align-baseline text-[calc(16px*var(--fs-cart))] font-medium tracking-normal text-text-muted"
        className="text-cart-xl text-text"
      />
    </div>
  );
}
