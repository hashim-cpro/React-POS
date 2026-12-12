import { useState } from "react";
import eyeClose from "../../assets/eyeclose.svg";
import eyeOpen from "../../assets/eyeopen.svg";
import PillField, { pillInputClass } from "./PillField";

export default function PasswordPillField({ label, onForgotPassword, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <PillField label={label}>
      <div className="relative w-full">
        <input type={visible ? "text" : "password"} className={`${pillInputClass} pr-10`} {...props} />
        {onForgotPassword && (
          <p
            onClick={onForgotPassword}
            className="block text-accent-primary text-xs font-medium font-poppins pl-4 my-2 cursor-pointer hover:text-accent-primary-hover"
          >
            Forgot Password?
          </p>
        )}
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="absolute right-3 top-[21px] transform -translate-y-1/2 text-text-secondary hover:text-text-primary focus:outline-none"
        >
          {visible ? <img src={eyeOpen} alt="showpass" /> : <img src={eyeClose} alt="hidepass" />}
        </button>
      </div>
    </PillField>
  );
}
