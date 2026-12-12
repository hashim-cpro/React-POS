export default function ThemeOption({ id, name, checked, onSelect }) {
  const inputId = `theme-${id}`;
  return (
    <div className="flex items-center space-x-2">
      <input
        type="radio"
        id={inputId}
        name="theme"
        value={id}
        checked={checked}
        onChange={onSelect}
        className="accent-accent-primary focus:ring-accent-primary"
        aria-label={`${name} theme`}
      />
      <label htmlFor={inputId} className="text-text-primary">
        {name}
      </label>
    </div>
  );
}
