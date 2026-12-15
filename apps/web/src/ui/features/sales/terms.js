const TERMS = [
  { value: "0", label: "Cash" },
  { value: "7", label: "Credit · 7 days" },
  { value: "14", label: "Credit · 14 days" },
  { value: "30", label: "Credit · 30 days" },
];

export const termsLabel = (days) => TERMS.find((option) => Number(option.value) === Number(days))?.label ?? `Credit · ${days} days`;

export default TERMS;
