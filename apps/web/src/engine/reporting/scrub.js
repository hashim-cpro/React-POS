const PATTERNS = [
  [/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]"],
  [/\b\d(?:[ -]?\d){11,18}\b/g, "[number]"],
  [/(?<![?&])\b(?:Bearer|token|secret|password)[=:\s]+\S+/gi, "[secret]"],
  [/([?&](?:secret|token|key|userId)=)[^&\s]+/gi, "$1[hidden]"],
];

export default function scrub(text) {
  return PATTERNS.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), String(text ?? ""));
}

export const scrubContext = (context = {}) =>
  Object.fromEntries(Object.entries(context).map(([key, value]) => [key, typeof value === "string" ? scrub(value) : value]));
