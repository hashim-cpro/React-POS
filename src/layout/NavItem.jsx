import { Link, useLocation } from "react-router-dom";
import lineSvg from "../assets/line.svg";
import cx from "../lib/cx";
import NavIcon from "./NavIcon";

const FEATURED_MOBILE = "max-sm:p-3 max-sm:bg-accent-primary max-sm:rounded-full max-sm:shadow-accent";

export default function NavItem({ path, label, icon, showOnMobile, featured, first }) {
  const { pathname } = useLocation();
  const active = pathname === path;

  return (
    <Link
      to={path}
      className={cx(
        "items-center justify-center flex-col text-[13px] font-poppins sm:font-[400] font-[500] sm:w-[95px] sm:h-[68px] rounded-[6px] m-[5px_0] group relative",
        active
          ? "sm:bg-accent-primary bg-bg-secondary sm:text-on-accent text-accent-primary sm:hover:bg-accent-primary"
          : "sm:text-text-primary text-text-tertiary hover:bg-hover-bg",
        showOnMobile ? "flex" : "hidden sm:flex"
      )}
    >
      <span
        className={cx(
          "sm:w-[30px] sm:h-[30px] items-center justify-center sm:bg-bg-secondary sm:rounded-full",
          active ? "hidden sm:flex" : "flex",
          featured && FEATURED_MOBILE
        )}
      >
        <NavIcon name={icon} variant="outline" />
      </span>
      <span className={cx("sm:hidden", active ? "block" : "hidden", featured && FEATURED_MOBILE)}>
        <NavIcon name={icon} variant="filled" />
      </span>
      <span className={cx("transition-all duration-300", featured && "max-sm:hidden")}>{label}</span>
      <img
        src={lineSvg}
        alt="___"
        className={cx("absolute top-0 left-1/2 transform -translate-x-1/2 hidden sm:block", (active || first) && "sm:hidden")}
      />
    </Link>
  );
}
