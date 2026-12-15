import Button from "../../components/Button";

export default function TillActions({ actions }) {
  return (
    <div className="mt-auto flex gap-3">
      {actions.map(({ label, shortcut, onClick }) => (
        <Button key={label} size="lg" shortcut={shortcut} onClick={onClick} className="min-w-0 flex-1">
          {label}
        </Button>
      ))}
    </div>
  );
}
