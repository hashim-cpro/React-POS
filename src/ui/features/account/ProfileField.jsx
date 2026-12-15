export default function ProfileField({ label, value }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-sans text-label-sm text-text-secondary">{label}</span>
      <span className="font-text text-body text-text">{value}</span>
    </div>
  );
}
