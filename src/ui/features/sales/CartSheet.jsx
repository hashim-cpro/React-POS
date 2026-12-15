import Overlay from "../../components/Overlay";

export default function CartSheet({ label, onClose, children }) {
  return (
    <Overlay
      label={label}
      onClose={onClose}
      className="items-end justify-end md:items-stretch md:p-2"
      panelClassName="flex h-[calc(100dvh-16px)] w-full animate-rise flex-col md:h-full md:max-w-[400px]"
    >
      <span className="mx-auto mb-1 h-1 w-10 shrink-0 rounded-sm bg-border-strong md:hidden" aria-hidden="true" />
      <div className="flex min-h-0 flex-1 [&>section]:max-md:rounded-b-none">{children}</div>
    </Overlay>
  );
}
