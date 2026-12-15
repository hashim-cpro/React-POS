import HighlightedText from "../../components/HighlightedText";
import cx from "../../../lib/cx";

const clamps = { 2: "line-clamp-2", 3: "line-clamp-3" };
const TAIL_WORDS = 2;

const splitTail = (name) => {
  const words = name.trim().split(/\s+/);
  if (words.length <= TAIL_WORDS) return { head: name, tail: "" };
  return { head: words.slice(0, -TAIL_WORDS).join(" "), tail: words.slice(-TAIL_WORDS).join(" ") };
};

export default function ProductName({ name, query, lines = 2, className }) {
  if (lines === 1) {
    const { head, tail } = splitTail(name);
    return (
      <span className={cx("flex min-w-0 whitespace-nowrap font-text font-bold text-text", className)} title={name}>
        <span className="min-w-0 overflow-hidden text-ellipsis">
          <HighlightedText text={head} query={query} />
        </span>
        {tail && (
          <span className="shrink-0 pl-[0.28em]">
            <HighlightedText text={tail} query={query} />
          </span>
        )}
      </span>
    );
  }
  return (
    <span className={cx("break-words font-text font-bold text-text", clamps[lines], className)} title={name}>
      <HighlightedText text={name} query={query} />
    </span>
  );
}
