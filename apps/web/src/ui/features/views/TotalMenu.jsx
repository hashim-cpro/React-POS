import Menu from "../../components/Menu";
import MenuItem from "../../components/MenuItem";
import { TOTAL_KINDS, computeTotal } from "../../../lib/totals";
import { isNumericField } from "./fieldTypes";
import { formatTotal } from "./viewModel";

export default function TotalMenu({ field, values, current, onPick }) {
  return (
    <Menu label="Total row" className="w-[180px] !min-w-0">
      {TOTAL_KINDS.map((kind) => (
        <MenuItem
          key={kind.id}
          role="menuitemradio"
          aria-checked={current === kind.id}
          active={current === kind.id}
          disabled={kind.numeric && !isNumericField(field)}
          value={kind.id === "none" ? "" : formatTotal(kind.id, field, computeTotal(kind.id, values))}
          onClick={() => onPick(kind.id)}
        >
          {kind.label}
        </MenuItem>
      ))}
    </Menu>
  );
}
