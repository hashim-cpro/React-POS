import { sumBy } from "../../../lib/math";

const PREVIEW_COUNT = 2;

export const itemCount = (items) => sumBy(items, (item) => Math.abs(item.quantity));

export const itemPreview = (items) => {
  const names = items.slice(0, PREVIEW_COUNT).map((item) => item.name);
  const more = items.length - PREVIEW_COUNT;
  return `${names.join(", ")}${more > 0 ? ` +${more}` : ""}`;
};
