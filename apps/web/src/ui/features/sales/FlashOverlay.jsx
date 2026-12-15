export default function FlashOverlay({ pulse }) {
  return <span key={pulse} className="pointer-events-none absolute inset-0 -z-10 animate-flash-out bg-success-soft" aria-hidden="true" />;
}
