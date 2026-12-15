export default function IconToggle({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-text-muted hover:bg-accent-ghost hover:text-text"
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
