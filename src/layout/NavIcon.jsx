import { navIcons } from "./navIcons";

export default function NavIcon({ name, variant }) {
  const { viewBox, className, paths } = navIcons[name][variant];
  return (
    <svg viewBox={viewBox} xmlns="http://www.w3.org/2000/svg" className={className}>
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
