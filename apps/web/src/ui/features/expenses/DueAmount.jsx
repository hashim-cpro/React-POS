import Button from "../../components/Button";
import { formatAmount } from "../../../lib/format";

export default function DueAmount({ row, value, onRecord }) {
  return (
    <span className="inline-flex items-center justify-end gap-2.5">
      {formatAmount(value)}
      <Button
        size="sm"
        className="!h-[26px]"
        onClick={(event) => {
          event.stopPropagation();
          onRecord(row);
        }}
      >
        Record
      </Button>
    </span>
  );
}
