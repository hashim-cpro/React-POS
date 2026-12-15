import EmptyState from "../../components/EmptyState";

export default function ProductGrid({ products, emptyMessage, renderTile }) {
  if (products.length === 0) return <EmptyState className="rounded-lg border bg-surface">{emptyMessage}</EmptyState>;
  return (
    <div className="tile-grid grid gap-3">
      {products.map(renderTile)}
    </div>
  );
}
