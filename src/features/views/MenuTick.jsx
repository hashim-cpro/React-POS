import { CheckIcon } from "@heroicons/react/24/outline";

export default function MenuTick({ on }) {
  return <CheckIcon className={on ? "ml-auto h-4 w-4 !text-accent-text" : "ml-auto h-4 w-4 opacity-0"} aria-hidden="true" />;
}
