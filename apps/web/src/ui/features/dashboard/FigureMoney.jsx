import Money from "../../components/Money";

export default function FigureMoney({ value }) {
  return <Money value={value} tone="plain" symbolClassName="mr-[3px] text-caption font-medium text-text-muted" />;
}
