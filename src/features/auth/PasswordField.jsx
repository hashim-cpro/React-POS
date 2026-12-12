import { forwardRef, useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import TextField from "../../components/TextField";

const PasswordField = forwardRef(function PasswordField(props, ref) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeSlashIcon : EyeIcon;
  return (
    <TextField
      ref={ref}
      type={visible ? "text" : "password"}
      suffix={
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
          className="text-text-muted hover:text-text"
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </button>
      }
      {...props}
    />
  );
});

export default PasswordField;
