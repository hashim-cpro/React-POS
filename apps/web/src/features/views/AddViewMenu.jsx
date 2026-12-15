import { useState } from "react";
import Button from "../../components/Button";
import Menu from "../../components/Menu";
import MenuHead from "../../components/MenuHead";
import MenuItem from "../../components/MenuItem";
import MenuNameField from "../../components/MenuNameField";
import MenuRow from "../../components/MenuRow";
import MenuSeparator from "../../components/MenuSeparator";
import SegmentedControl from "../../components/SegmentedControl";
import Select from "../../components/Select";
import ViewGlyph from "./ViewGlyph";
import { LAYOUTS } from "./viewModel";

const AUDIENCE_OPTIONS = [
  { value: "everyone", label: "Everyone" },
  { value: "me", label: "Just me" },
];

export default function AddViewMenu({ openView, onCreate }) {
  const [name, setName] = useState("New view");
  const [layout, setLayout] = useState("table");
  const [startFrom, setStartFrom] = useState("copy");
  const [audience, setAudience] = useState("everyone");

  return (
    <Menu label="Add a view" className="w-[290px]">
      <MenuHead>Add a view</MenuHead>
      <MenuNameField value={name} label="View name" autoFocus onCommit={setName} />
      {LAYOUTS.map((option) => (
        <MenuItem
          key={option.id}
          role="menuitemradio"
          aria-checked={layout === option.id}
          active={layout === option.id}
          className="min-h-11"
          glyph={<ViewGlyph layout={option.id} className="text-text-muted" />}
          onClick={() => setLayout(option.id)}
        >
          <span className="flex flex-col">
            <span>{option.label}</span>
            <span className="font-sans text-caption text-text-muted">{option.description}</span>
          </span>
        </MenuItem>
      ))}
      <MenuSeparator />
      <MenuRow label="Start from">
        <Select
          size="sm"
          aria-label="Start from"
          className="w-[150px]"
          value={startFrom}
          options={[
            { value: "copy", label: `Copy of ${openView.name}` },
            { value: "blank", label: "Blank" },
          ]}
          onChange={(event) => setStartFrom(event.target.value)}
        />
      </MenuRow>
      <MenuRow label="Shown to">
        <SegmentedControl label="Shown to" size="sm" options={AUDIENCE_OPTIONS} value={audience} onChange={setAudience} />
      </MenuRow>
      <div className="px-1.5 pb-0.5 pt-2">
        <Button variant="primary" size="sm" block shortcut="Enter" onClick={() => onCreate({ name: name.trim() || "New view", layout, startFrom, shared: audience === "everyone" })}>
          Add view
        </Button>
      </div>
    </Menu>
  );
}
