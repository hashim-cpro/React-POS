import { useCallback, useRef, useState } from "react";
import Input from "../../components/Input";
import Label from "../../components/Label";
import useClickOutside from "../../hooks/useClickOutside";

export default function CategoryField({ value, categories, onChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  const matches = categories.filter((category) => category.toLowerCase().includes(value.toLowerCase()));

  useClickOutside(containerRef, close, open);

  return (
    <div className="relative" ref={containerRef}>
      <Label>Category</Label>
      <Input
        className="mt-1"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        required
      />
      {open && (
        <div className="absolute z-10 w-full mt-1 bg-bg-secondary border border-border-color rounded-md shadow-lg">
          {matches.length > 0 ? (
            <ul className="max-h-48 overflow-auto">
              {matches.map((category) => (
                <li
                  key={category}
                  className="px-4 py-2 hover:bg-bg-tertiary cursor-pointer"
                  onClick={() => {
                    onChange(category);
                    close();
                  }}
                >
                  {category}
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4">
              <p className="text-sm text-text-secondary">No matching categories</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
