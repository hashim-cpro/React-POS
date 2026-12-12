import DataTable from "../../components/DataTable";
import Thumbnail from "../../components/Thumbnail";
import cx from "../../lib/cx";
import { formatCurrency } from "../../lib/format";
import { needsRestock } from "./stock";

const columns = [
  {
    key: "name",
    header: "Name",
    render: (product) => (
      <span className="flex items-center gap-3">
        <Thumbnail src={product.image} alt={product.name} className="h-10 w-10 rounded-card" />
        <span className="font-medium">{product.name}</span>
      </span>
    ),
  },
  { key: "category", header: "Category" },
  { key: "sku", header: "SKU" },
  {
    key: "quantity",
    header: "Stock",
    render: (product) => (
      <span className={cx(needsRestock(product) && "font-semibold text-danger")}>{product.quantity}</span>
    ),
  },
  { key: "location", header: "Location" },
  { key: "purchaseRate", header: "Purchase", align: "right", render: (p) => formatCurrency(p.purchaseRate) },
  { key: "wholesalePrice", header: "Wholesale", align: "right", render: (p) => formatCurrency(p.wholesalePrice) },
  { key: "retailPrice", header: "Retail", align: "right", render: (p) => formatCurrency(p.retailPrice) },
];

export default function ProductTable({ products, sort, onSort, onSelect }) {
  return (
    <DataTable
      columns={columns}
      rows={products}
      sort={sort}
      onSort={onSort}
      onRowClick={onSelect}
      emptyMessage="No products found"
    />
  );
}
