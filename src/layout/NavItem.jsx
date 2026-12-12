import { NavLink } from "react-router-dom";
import cx from "../lib/cx";

export default function NavItem({ path, label, icon: Icon, activeIcon: ActiveIcon, featured, desktopOnly }) {
  return (
    <NavLink
      to={path}
      end
      className={({ isActive }) =>
        cx(
          "flex-col items-center justify-center gap-1 rounded-control text-[13px] font-medium sm:h-[68px] sm:w-[95px]",
          desktopOnly ? "hidden sm:flex" : "flex",
          isActive ? "text-primary sm:bg-primary sm:text-on-primary" : "text-content-subtle hover:bg-primary/10 sm:text-content"
        )
      }
    >
      {({ isActive }) => {
        const CurrentIcon = isActive ? ActiveIcon : Icon;
        return (
          <>
            <span
              className={cx(
                "flex items-center justify-center sm:h-8 sm:w-8 sm:rounded-full sm:bg-surface sm:text-content",
                featured && "max-sm:rounded-full max-sm:bg-primary max-sm:p-3 max-sm:text-on-primary max-sm:shadow-popover"
              )}
            >
              <CurrentIcon className="h-6 w-6 sm:h-[18px] sm:w-[18px]" />
            </span>
            <span className={cx(featured && "hidden sm:inline")}>{label}</span>
          </>
        );
      }}
    </NavLink>
  );
}
