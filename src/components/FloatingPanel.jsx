export default function FloatingPanel({ children }) {
  return <div className="fixed top-[65px] sm:right-6 right-[5px] shadow sm:rounded-[10px] rounded-[6px] p-0 z-20">{children}</div>;
}
