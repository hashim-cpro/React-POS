import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import cx from "../../lib/cx";

const GAP = 4;
const EDGE = 8;
const FOCUS_ORDER = ["[data-autofocus]", "[data-menu-item]:not([disabled])", "input:not([disabled]), button:not([disabled])"];

const anchorRect = (anchor) => (anchor instanceof Element ? anchor.getBoundingClientRect() : anchor);

const place = (rect, size, placement) => {
  const sideLeft = rect.right + GAP + size.width <= window.innerWidth - EDGE ? rect.right + GAP : rect.left - GAP - size.width;
  const preferLeft = { end: rect.right - size.width, right: sideLeft }[placement] ?? rect.left;
  const preferTop = placement === "right" ? rect.top : rect.bottom + GAP;
  const left = Math.min(Math.max(EDGE, preferLeft), window.innerWidth - size.width - EDGE);
  const fitsBelow = preferTop + size.height <= window.innerHeight - EDGE;
  const top = fitsBelow ? preferTop : Math.max(EDGE, window.innerHeight - EDGE - size.height);
  return { left, top };
};

export default function Popup({ anchor, placement = "start", onClose, className, children }) {
  const ref = useRef(null);
  const inside = useRef(false);
  const [position, setPosition] = useState(null);
  const closeRef = useRef(onClose);

  useLayoutEffect(() => {
    closeRef.current = onClose;
  });

  useLayoutEffect(() => {
    const update = () => {
      if (!ref.current || !anchor) return;
      setPosition(place(anchorRect(anchor), ref.current.getBoundingClientRect(), placement));
    };
    update();
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [anchor, placement]);

  useEffect(() => {
    const opener = document.activeElement;
    const node = ref.current;
    FOCUS_ORDER.map((selector) => node?.querySelector(selector)).find(Boolean)?.focus();
    const closeOutside = (event) => {
      const onAnchor = anchor instanceof Element && anchor.contains(event.target);
      if (!inside.current && !onAnchor) closeRef.current();
      inside.current = false;
    };
    document.addEventListener("mousedown", closeOutside);
    return () => {
      document.removeEventListener("mousedown", closeOutside);
      if (node?.contains(document.activeElement) || document.activeElement === document.body) opener?.focus?.();
    };
  }, [anchor]);

  const closeOnEscape = (event) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    event.preventDefault();
    onClose();
  };

  return createPortal(
    <div
      ref={ref}
      onMouseDown={() => {
        inside.current = true;
      }}
      onKeyDown={closeOnEscape}
      style={position ?? { left: 0, top: 0 }}
      className={cx("fixed z-popover", !position && "opacity-0", className)}
    >
      {children}
    </div>,
    document.body
  );
}
