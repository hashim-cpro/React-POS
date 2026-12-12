import cx from "../../lib/cx";

export const pillInputClass =
  "h-10 w-full bg-input-bg rounded-[30px] border-2 focus:border-accent-primary focus:outline-none focus:bg-input-bg indent-4";

export default function PillField({ label, children, ...props }) {
  return (
    <div className="flex items-center flex-col">
      <span className="w-9/12 flex flex-col">
        <label className="block text-text-secondary text-xs font-bold font-poppins pl-4">{label}</label>
        {children ?? <input className={cx(pillInputClass)} {...props} />}
      </span>
    </div>
  );
}
