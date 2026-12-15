export default function StateMessage({ title, meta, children }) {
  return (
    <span className="inline-block max-w-[520px] whitespace-normal text-center">
      <span className="block font-sans text-title-3 text-text">{title}</span>
      {meta && <span className="mt-0.5 block font-sans text-body-sm text-text-muted">{meta}</span>}
      {children && <span className="mt-3 inline-flex flex-wrap justify-center gap-2">{children}</span>}
    </span>
  );
}
