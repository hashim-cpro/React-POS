import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import Button from "../../components/Button";
import Card from "../../components/Card";
import CardHeader from "../../components/CardHeader";
import EmptyState from "../../components/EmptyState";
import TextLink from "../../components/TextLink";
import ProductName from "../inventory/ProductName";
import StockBadge from "../inventory/StockBadge";

const VISIBLE = 6;

export default function LowStockCard({ products }) {
  return (
    <Card className="flex flex-col">
      <CardHeader title="Low stock">{products.length > 0 && <TextLink to="/inventory">View all</TextLink>}</CardHeader>
      <ul className="flex flex-col">
        {products.slice(0, VISIBLE).map((product) => (
          <li key={product.id} className="flex items-center gap-3 border-t py-2.5">
            <ProductName name={product.name} lines={1} className="min-w-0 flex-1 text-product" />
            <StockBadge product={product} />
          </li>
        ))}
      </ul>
      {products.length === 0 ? (
        <EmptyState icon={CheckCircleIcon} title="Stock looks healthy" className="border-t" />
      ) : (
        <Button as={Link} to="/purchases" block className="mt-3">
          Start a purchase for these {products.length}
        </Button>
      )}
    </Card>
  );
}
