import { useCallback, useSyncExternalStore } from "react";

const sentinel = (name) => document.querySelector(`[data-shell-breakpoint="${name}"]`);

export default function useShellBreakpoint(name) {
  const subscribe = useCallback(
    (notify) => {
      const element = sentinel(name);
      if (!element) return () => {};
      const observer = new ResizeObserver(notify);
      observer.observe(element);
      return () => observer.disconnect();
    },
    [name]
  );
  return useSyncExternalStore(subscribe, () => Boolean(sentinel(name)?.offsetWidth));
}
