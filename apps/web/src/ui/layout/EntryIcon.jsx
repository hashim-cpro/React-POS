import cx from "../../lib/cx";
import { FALLBACK_HERO_ICON, heroIcons } from "./heroIcons";
import NavIcon from "./NavIcon";

export default function EntryIcon({ icon, filled = false, className }) {
  if (icon.nav) return <NavIcon name={icon.nav} variant={filled ? "filled" : "outline"} className={cx("fill-current", className)} />;
  const { outline, solid } = heroIcons[icon.hero] ?? heroIcons[FALLBACK_HERO_ICON];
  const Icon = filled ? solid : outline;
  return <Icon className={className} aria-hidden="true" />;
}
