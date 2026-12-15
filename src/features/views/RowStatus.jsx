import Badge from "../../components/Badge";

export default function RowStatus({ status }) {
  if (!status?.text) return null;
  if (!status.tone) return <span className="font-sans text-caption text-text-muted">{status.text}</span>;
  return <Badge tone={status.tone}>{status.text}</Badge>;
}
