export default function focusField(ref) {
  if (window.matchMedia("(pointer: fine)").matches) ref.current?.focus();
}
