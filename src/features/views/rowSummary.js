import { formatFieldValue } from "./fields";

export const phoneConfig = (listView) => ({ ...listView.list.phone, ...listView.view.phone });

export const rowSummary = (listView) => {
  const { read, fieldsById, list, context } = listView;
  const config = phoneConfig(listView);
  const keyField = fieldsById[list.keyField];
  const figureField = fieldsById[config.figure];
  const statusField = fieldsById[config.status];
  const metaFields = (config.meta ?? []).map((id) => fieldsById[id]).filter(Boolean);
  return (row) => {
    const statusValue = statusField && read(row, statusField.id);
    return {
      title: formatFieldValue(keyField, read(row, keyField.id)),
      figure: figureField ? formatFieldValue(figureField, read(row, figureField.id)) : "",
      meta: metaFields
        .map((field) => formatFieldValue(field, read(row, field.id)))
        .filter(Boolean)
        .join(" · "),
      status: statusField ? { text: formatFieldValue(statusField, statusValue), tone: statusField.tone?.(statusValue, row, context) } : null,
    };
  };
};
