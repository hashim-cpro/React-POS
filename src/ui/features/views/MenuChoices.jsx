import Menu from "../../components/Menu";
import MenuHead from "../../components/MenuHead";
import MenuItem from "../../components/MenuItem";
import MenuTick from "./MenuTick";

export default function MenuChoices({ title, options, value, onBack, onPick, children }) {
  return (
    <Menu label={title} className="w-[310px]">
      <MenuHead onBack={onBack}>{title}</MenuHead>
      {options.map((option) => (
        <MenuItem
          key={String(option.value)}
          role="menuitemradio"
          aria-checked={option.value === value}
          glyph={option.glyph}
          className={option.description ? "min-h-11" : undefined}
          trailing={<MenuTick on={option.value === value} />}
          onClick={() => onPick(option.value)}
        >
          {option.description ? (
            <span className="flex flex-col">
              <span>{option.label}</span>
              <span className="font-sans text-caption text-text-muted">{option.description}</span>
            </span>
          ) : (
            option.label
          )}
        </MenuItem>
      ))}
      {children}
    </Menu>
  );
}
