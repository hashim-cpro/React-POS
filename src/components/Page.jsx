export default function Page({ actions, children }) {
  return (
    <div className="space-y-6">
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      {children}
    </div>
  );
}
