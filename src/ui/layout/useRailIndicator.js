import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, prefersStillness } from "../../lib/motion";

const LABEL_ARRIVAL = 0.26;

export default function useRailIndicator(activeIndex) {
  const navRef = useRef(null);
  const indicatorRef = useRef(null);
  const current = useRef(-1);
  const timeline = useRef(null);
  const [markedIndex, setMarkedIndex] = useState(activeIndex);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator || activeIndex === -1) return;
    const items = nav.querySelectorAll("[data-rail-item]");
    const offset = (index) => items[index].offsetTop - items[0].offsetTop;
    const travel = (instant) => {
      timeline.current?.kill();
      const y = offset(activeIndex);
      if (instant || prefersStillness()) {
        gsap.set(indicator, { y });
        setMarkedIndex(activeIndex);
        return;
      }
      setMarkedIndex(-1);
      timeline.current = gsap
        .timeline()
        .to(indicator, { y, duration: 0.4, ease: "power3.inOut" }, 0)
        .call(() => setMarkedIndex(activeIndex), null, LABEL_ARRIVAL);
    };
    travel(current.current === -1);
    current.current = activeIndex;
    let observed = false;
    const settle = () => {
      if (!observed) {
        observed = true;
        return;
      }
      timeline.current?.kill();
      gsap.set(indicator, { y: offset(activeIndex) });
      setMarkedIndex(activeIndex);
    };
    const observer = new ResizeObserver(settle);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [activeIndex]);

  useEffect(() => () => timeline.current?.kill(), []);

  return { navRef, indicatorRef, markedIndex };
}
