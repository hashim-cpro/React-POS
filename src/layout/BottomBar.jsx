import { useLocation } from "react-router-dom";
import { navigation } from "../app/navigation";
import BottomBarItem from "./BottomBarItem";

const phoneItems = navigation.filter((item) => item.onPhone);

export default function BottomBar() {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-[5px] bottom-[calc(5px+env(safe-area-inset-bottom))] z-rail flex h-bottombar items-center justify-around rounded-rail bg-surface px-1.5 shadow-rail contrast:border md:hidden"
    >
      {phoneItems.map((item) => (
        <BottomBarItem key={item.path} item={item} active={item.path === pathname} />
      ))}
    </nav>
  );
}
