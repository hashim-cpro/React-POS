import { useDispatch, useSelector } from "react-redux";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import Text from "../../components/Text";
import cx from "../../lib/cx";
import { SYSTEM_THEME_ID, findTheme, themes } from "../../theme/themes";
import { selectThemePreference, themeChanged } from "../account/accountSlice";

const SWATCH_TOKENS = ["canvas", "surface", "primary", "accent", "content"];

const OPTIONS = [
  { id: SYSTEM_THEME_ID, name: "System", previews: [findTheme("light"), findTheme("dark")] },
  ...themes.map((theme) => ({ id: theme.id, name: theme.name, previews: [theme] })),
];

function ThemeSwatch({ theme }) {
  return (
    <span className="flex flex-1 overflow-hidden" style={{ background: theme.color.canvas }}>
      {SWATCH_TOKENS.map((token) => (
        <span key={token} className="h-10 flex-1" style={{ background: theme.color[token] }} />
      ))}
    </span>
  );
}

export default function ThemePicker() {
  const dispatch = useDispatch();
  const preference = useSelector(selectThemePreference);

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
      {OPTIONS.map(({ id, name, previews }) => {
        const active = preference === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => dispatch(themeChanged(id))}
            className={cx(
              "space-y-2 rounded-card border-2 p-2 text-left transition-colors",
              active ? "border-primary" : "border-border hover:border-primary/50"
            )}
          >
            <span className="flex overflow-hidden rounded-card">
              {previews.map((theme) => (
                <ThemeSwatch key={theme.id} theme={theme} />
              ))}
            </span>
            <span className="flex items-center justify-between">
              <Text as="span" className="text-sm font-medium">
                {name}
              </Text>
              {active && <CheckCircleIcon className="h-5 w-5 text-primary" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
