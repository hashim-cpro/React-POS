import { useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import IconButton from "./IconButton";
import Input from "./Input";

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input type={visible ? "text" : "password"} className="pr-11" {...props} />
      <IconButton
        icon={visible ? EyeSlashIcon : EyeIcon}
        label={visible ? "Hide password" : "Show password"}
        onClick={() => setVisible(!visible)}
        className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5"
      />
    </div>
  );
}
