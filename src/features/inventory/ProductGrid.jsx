import Button from "../../components/Button";
import DetailRow from "../../components/DetailRow";
import EmptyState from "../../components/EmptyState";
import Grid from "../../components/Grid";
import Text from "../../components/Text";
import { formatCurrency } from "../../lib/format";
import ProductCard from "./ProductCard";
import StockBadge from "./StockBadge";

export default function ProductGrid({ products, onSelect }) {
  return (
    <Grid columns={4}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          subtitle={product.category}
          action={
            <Button variant="secondary" block onClick={() => onSelect(product)}>
              Edit
            </Button>
          }
        >
          <div className="space-y-1">
            <DetailRow label="Retail" value={formatCurrency(product.retailPrice)} />
            <DetailRow label="Wholesale" value={formatCurrency(product.wholesalePrice)} />
            <DetailRow label="Purchase" value={formatCurrency(product.purchaseRate)} />
          </div>
          <StockBadge product={product} showCount />
          <Text variant="caption">SKU: {product.sku}</Text>
        </ProductCard>
      ))}
      {products.length === 0 && <EmptyState>No products found</EmptyState>}
    </Grid>
  );
}
