import SuggestionList from "../../components/SuggestionList";
import { shortcuts } from "../../app/shortcuts";
import { formatAmount } from "../../../lib/format";
import ProductName from "../inventory/ProductName";

const shorten = (text) => (text.length > 18 ? `${text.slice(0, 18)}…` : text);

const productItem = (product, query) => ({
  key: product.id,
  content: (
    <>
      <ProductName name={product.name} query={query} lines={1} />
      <span className="truncate font-mono text-caption text-text-muted">
        {[product.sku, `${product.quantity} in stock`, `last cost ${formatAmount(product.purchaseRate)}`].filter(Boolean).join(" · ")}
      </span>
    </>
  ),
});

export default function ProductSuggestions({ id, lineEntry }) {
  const { options, query, cursor, setCursor, pick } = lineEntry;
  const items = options.map((product) =>
    product ? productItem(product, query) : { key: "create", combo: shortcuts.createProduct, content: <span>Create “{shorten(query)}” as a new product</span> }
  );
  return <SuggestionList id={id} label="Products" items={items} cursor={cursor} onHover={setCursor} onPick={pick} className="-mt-2 max-w-[520px]" />;
}
