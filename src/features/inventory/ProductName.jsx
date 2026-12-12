import HighlightedText from "../../components/HighlightedText";
import cx from "../../lib/cx";

const clamps = { 1: "line-clamp-1", 2: "line-clamp-2", 3: "line-clamp-3" };

export default function ProductName({ name, query, lines = 2, className }) {
  return (
    <span className={cx("break-words font-text font-bold text-text", clamps[lines], className)} title={name}>
      <HighlightedText text={name} query={query} />
    </span>
  );
}
