const readableRules = (sheet) => {
  try {
    return [...sheet.cssRules].map((rule) => rule.cssText).join("\n");
  } catch {
    return "";
  }
};

export const printableHtml = (element, pageStyle) => {
  const styles = [...document.styleSheets].map(readableRules).join("\n");
  const root = document.documentElement;
  const attributes = [...root.attributes].map(({ name, value }) => `${name}="${value.replaceAll('"', "&quot;")}"`).join(" ");
  return `<!doctype html><html ${attributes}><head><meta charset="utf-8"><style>${styles}\n${pageStyle}</style></head><body>${element.outerHTML}</body></html>`;
};
