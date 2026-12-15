import { useMemo } from "react";
import { filterRows, searchRows } from "../../../lib/rowFilters";
import { groupRows, sortRows } from "../../../lib/rowOrder";
import { computeTotal } from "../../../lib/totals";
import { bucketValue, rowSearchText } from "./fields";

export default function useListRows({ rows, fields, read, view, views, query, columns }) {
  const fieldsById = useMemo(() => Object.fromEntries(fields.map((field) => [field.id, field])), [fields]);

  const filterValue = useMemo(
    () => (row, fieldId, op) => (op === "in" ? bucketValue(fieldsById[fieldId], read(row, fieldId)) : read(row, fieldId)),
    [fieldsById, read]
  );

  const searched = useMemo(() => searchRows(rows, query, rowSearchText(fields, read)), [rows, query, fields, read]);

  const filtered = useMemo(() => filterRows(searched, view.filters ?? [], filterValue), [searched, view.filters, filterValue]);

  const sorted = useMemo(() => sortRows(filtered, view.sort, read), [filtered, view.sort, read]);

  const groupField = fieldsById[view.group?.field];
  const groups = useMemo(
    () => (groupField ? groupRows(sorted, (row) => bucketValue(groupField, read(row, groupField.id)) ?? "") : null),
    [groupField, sorted, read]
  );

  const totals = useMemo(
    () =>
      Object.fromEntries(
        columns.filter((column) => column.total && column.total !== "none").map((column) => [column.field, computeTotal(column.total, sorted.map((row) => read(row, column.field)))])
      ),
    [columns, sorted, read]
  );

  const counts = useMemo(
    () => Object.fromEntries(views.map((candidate) => [candidate.id, filterRows(rows, candidate.filters ?? [], filterValue).length])),
    [views, rows, filterValue]
  );

  return { fieldsById, searched, filtered: sorted, groups, groupField, totals, counts, filterValue };
}
