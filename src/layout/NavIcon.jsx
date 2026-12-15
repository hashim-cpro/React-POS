import { navIcons } from "./navIcons";

export default function NavIcon({ name, variant = "outline", className }) {
  const { viewBox, paths } = navIcons[name][variant];
  return (
    <svg viewBox={viewBox} xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
