import { twMerge } from "tailwind-merge";

export default function cx(...classes) {
  return twMerge(classes.filter(Boolean).join(" "));
}
