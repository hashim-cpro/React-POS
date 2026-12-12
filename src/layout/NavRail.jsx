import { useLocation } from "react-router-dom";
import { navigation } from "../app/navigation";
import Logo from "./Logo";
import RailItem from "./RailItem";

export default function NavRail() {
  const { pathname } = useLocation();
  const activeIndex = navigation.findIndex((item) => item.path === pathname);

  return (
    <aside
      aria-label="Main"
      className="z-rail my-1 ml-[5px] hidden w-rail-compact shrink-0 flex-col items-center overflow-y-auto rounded-rail bg-surface py-4 shadow-rail contrast:border md:flex lg:w-rail"
    >
      <Logo />
      <nav className="relative mt-[15px] flex flex-col items-center [--rail-step:70px] lg:[--rail-step:78px]">
        {navigation.map((item, index) => (
          <RailItem
            key={item.path}
            item={item}
            active={index === activeIndex}
            divided={index !== 0 && index !== activeIndex && index !== activeIndex + 1}
          />
        ))}
        {activeIndex !== -1 && (
          <span
            aria-hidden="true"
            className="rail-indicator pointer-events-none absolute left-1/2 top-[5px] z-[1] -ml-[34px] h-[60px] w-[68px] rounded-sm bg-accent transition-transform duration-rail ease-rail will-change-transform lg:-ml-[47.5px] lg:h-rail-item-height lg:w-rail-item"
            style={{ transform: `translateY(calc(var(--rail-step) * ${activeIndex}))` }}
          />
        )}
      </nav>
    </aside>
  );
}
