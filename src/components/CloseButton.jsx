import cx from "../lib/cx";

export default function CloseButton({ className, ...props }) {
  return (
    <button type="button" className={cx("text-text-tertiary hover:text-text-secondary", className)} {...props}>
      <span className="sr-only">Close</span>
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  );
}
