import { Link } from "react-router-dom";
import { navigation } from "../app/navigation";
import Logo from "../components/Logo";
import NavItem from "./NavItem";

export default function Sidebar() {
  return (
    <aside className="fixed inset-x-1 top-1 z-20 flex h-12 items-center rounded-card bg-surface px-3 shadow sm:static sm:m-1 sm:h-auto sm:w-36 sm:shrink-0 sm:flex-col sm:px-0 sm:py-4">
      <Link to="/" aria-label="Home">
        <Logo />
      </Link>
      <nav className="fixed inset-x-1 bottom-1 flex h-[72px] items-center justify-around rounded-card bg-surface shadow sm:static sm:mt-6 sm:h-auto sm:flex-col sm:justify-start sm:gap-2 sm:shadow-none">
        {navigation.map((item) => (
          <NavItem key={item.path} {...item} />
        ))}
      </nav>
    </aside>
  );
}
