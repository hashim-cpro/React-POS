export default function SplitView({ aside, children }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">{children}</div>
      <div className="space-y-6">{aside}</div>
    </div>
  );
}
