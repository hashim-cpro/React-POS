import { useDispatch, useSelector } from "react-redux";
import { SYSTEM_THEME_ID, themes } from "../../theme/themes";
import { selectThemePreference, themeChanged } from "../account/accountSlice";
import ThemeOption from "./ThemeOption";

const SYSTEM_OPTION = { id: SYSTEM_THEME_ID, name: "System" };
const [lightTheme, darkTheme, ...extraThemes] = themes;
const OPTIONS = [lightTheme, darkTheme, SYSTEM_OPTION, ...extraThemes];

export default function ThemeSettings() {
  const dispatch = useDispatch();
  const preference = useSelector(selectThemePreference);

  return (
    <div className="p-4 space-y-4">
      <h3 className="text-lg font-semibold text-text-primary">Theme Settings</h3>
      <div className="space-y-2">
        {OPTIONS.map(({ id, name }) => (
          <ThemeOption key={id} id={id} name={name} checked={preference === id} onSelect={() => dispatch(themeChanged(id))} />
        ))}
      </div>
    </div>
  );
}
