export default function applyAppearance(settings, root) {
  const matches = (query) => window.matchMedia(query).matches;
  const followDevice = (value, deviceValue) => (value === "auto" || value === "follow" ? deviceValue : value);

  root.dataset.theme = settings.matchDevice && matches("(prefers-color-scheme: dark)") ? settings.darkTheme : settings.theme;
  root.dataset.text = settings.text;
  root.dataset.density = followDevice(settings.density, matches("(pointer: coarse)") ? "large" : "comfortable");
  root.dataset.motion = followDevice(settings.motion, matches("(prefers-reduced-motion: reduce)") ? "off" : "on");
  root.style.setProperty("--motion-speed", settings.speed);
  root.dataset.splash = settings.splash ? "on" : "off";
  root.dataset.tiles = settings.productTiles;
  root.dataset.nameLines = settings.nameLines;
  root.dataset.sizeChip = settings.sizeChip ? "on" : "off";
  root.dataset.highlight = settings.highlightMatches ? "on" : "off";
  if (settings.focusMode) root.dataset.focus = "";
  else delete root.dataset.focus;
  Object.entries(settings.textAreas).forEach(([area, size]) =>
    size === "auto" ? root.style.removeProperty(`--fs-${area}`) : root.style.setProperty(`--fs-${area}`, `var(--text-scale-${size})`)
  );
}
