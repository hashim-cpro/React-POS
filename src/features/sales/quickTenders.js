const NOTES = [5, 10, 20, 50, 100];

export default function quickTenders(due) {
  const rounded = NOTES.map((note) => Math.ceil(due / note) * note).filter((amount) => amount > due);
  return [due, ...new Set(rounded)].slice(0, 4);
}
