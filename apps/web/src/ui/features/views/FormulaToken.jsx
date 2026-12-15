import cx from "../../../lib/cx";

export default function FormulaToken({ token, fieldsById }) {
  if (token.type === "field") {
    return <span className="inline-flex h-6 items-center rounded-sm bg-accent-soft px-2 font-sans text-label-sm text-accent-text">{fieldsById[token.id]?.name ?? "?"}</span>;
  }
  if (token.type === "unknown") return <span className="text-danger-text underline decoration-dotted">{token.text}</span>;
  return <span className={cx(token.type === "number" ? "text-text" : "text-text-muted")}>{token.text}</span>;
}
