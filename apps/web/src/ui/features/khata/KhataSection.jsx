export default function KhataSection({ title, children }) {
  return (
    <section className="flex flex-col gap-1">
      <h4 className="m-0 font-sans text-caption font-semibold text-text-muted">{title}</h4>
      {children}
    </section>
  );
}
