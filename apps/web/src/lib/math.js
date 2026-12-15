export const sumBy = (records, select) =>
  records.reduce((total, record) => total + (Number(select(record)) || 0), 0);

export const totalsBy = (records, groupOf, valueOf) =>
  Object.entries(
    records.reduce((groups, record) => {
      const group = groupOf(record);
      groups[group] = (groups[group] ?? 0) + (Number(valueOf(record)) || 0);
      return groups;
    }, {})
  ).map(([name, value]) => ({ name, value }));

export const unique = (values) => [...new Set(values.filter(Boolean))];
