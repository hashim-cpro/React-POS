import Input from "../../components/Input";
import { formatAmount } from "../../lib/format";

export default function DiscountInput({ value, max, onChange }) {
  const change = (raw) => {
    const discount = parseFloat(raw);
    if (Number.isNaN(discount) || discount < 0) {
      onChange(0);
      return;
    }
    if (discount > max) {
      alert(`Maximum allowed discount is ${formatAmount(max)}%`);
      onChange(max);
      return;
    }
    onChange(discount);
  };

  return (
    <div className="flex items-center space-x-2">
      <Input
        type="number"
        value={value || 0}
        onChange={(event) => change(event.target.value)}
        className="w-20"
        min="0"
        max={max}
        step="0.1"
      />
      <span className="text-sm text-text-secondary">Max: {formatAmount(max)}%</span>
    </div>
  );
}
