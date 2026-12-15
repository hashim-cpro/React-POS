import Badge from "../../components/Badge";
import Money from "../../components/Money";
import cx from "../../../lib/cx";

export default function PartyRow({ id, title, detail, party, active, onPick, onHover }) {
  const owes = (party?.balance ?? 0) > 0;
  return (
    <div
      id={id}
      role="option"
      aria-selected={active}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onPick}
      onMouseEnter={onHover}
      className={cx("flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-2.5 py-1.5", active && "bg-accent-soft")}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-2 truncate font-sans text-label text-text">
          {title}
          {party?.wholesale && (
            <Badge tone="wholesale" dot={false}>
              W
            </Badge>
          )}
        </span>
        {detail && <span className="truncate font-sans text-caption text-text-muted">{detail}</span>}
      </span>
      {party && <Money value={party.balance ?? 0} className={cx("text-label", owes ? "text-warning-text" : "text-text-secondary")} />}
    </div>
  );
}
