import { splitMatches } from "../../lib/search";

export default function HighlightedText({ text, query = "" }) {
  return splitMatches(text, query).map(({ text: part, match }, index) => (match ? <mark key={index}>{part}</mark> : part));
}
