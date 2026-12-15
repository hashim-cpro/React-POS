import { format } from "date-fns";
import { shortcuts } from "../../app/shortcuts";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import cx from "../../../lib/cx";
import { formatAmount } from "../../../lib/format";
import { itemCount, itemPreview } from "./billItems";
import GridCell from "./GridCell";

export default function HeldRow({ entry, active, onHover, onRecall, onDiscard }) {
  return (
    <tr
      aria-selected={active}
      onMouseEnter={onHover}
      onDoubleClick={onRecall}
      className={cx("hover:[&>td]:bg-accent-ghost", active && "[&>td]:bg-accent-soft")}
    >
      <GridCell className="whitespace-nowrap font-bold text-text">{format(new Date(entry.createdAt), "HH:mm")}</GridCell>
      <GridCell className="whitespace-nowrap text-text">
        <span className="inline-flex items-center gap-2">
          {entry.partyName ?? "Walk-in"}
          {entry.billType === "wholesale" && (
            <Badge tone="wholesale" dot={false}>
              W
            </Badge>
          )}
        </span>
      </GridCell>
      <GridCell className="max-w-[320px] truncate whitespace-nowrap">
        <b className="font-semibold text-text">{itemCount(entry.items)}</b> <span className="text-text-muted">· {itemPreview(entry.items)}</span>
      </GridCell>
      <GridCell className="whitespace-nowrap text-right font-sans font-medium tabular-nums text-text">{formatAmount(entry.total)}</GridCell>
      <GridCell className="w-0 whitespace-nowrap text-right">
        <span className="inline-flex items-center gap-1">
          <Button size="sm" variant={active ? "primary" : "secondary"} shortcut={active ? shortcuts.submit : undefined} onClick={onRecall}>
            Recall
          </Button>
          <Button size="sm" variant="ghost" shortcut={active ? shortcuts.removeLine : undefined} onClick={onDiscard}>
            Discard
          </Button>
        </span>
      </GridCell>
    </tr>
  );
}
