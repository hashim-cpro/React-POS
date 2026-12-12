import DataTable from "../../components/DataTable";
import { formatAmount, formatPercent } from "../../lib/format";
import { grossMargin } from "../../lib/pricing";
import ProductName from "./ProductName";
import StockBadge from "./StockBadge";
import { needsRestock } from "./stock";

const columns = (query) => [
  {
    key: "name",
    header: "Product",
    sortable: true,
    primary: true,
    phone: "title",
    render: (product) => <ProductName name={product.name} query={query} className="text-product" />,
  },
  { key: "sku", header: "SKU", sortable: true, showFrom: "lg", phone: "meta", render: (product) => <span className="font-mono text-caption text-text-muted">{product.sku}</span> },
  { key: "category", header: "Category", sortable: true, showFrom: "xl", phone: "meta" },
  {
    key: "quantity",
    header: "Stock",
    sortable: true,
    numeric: true,
    phone: "meta",
    render: (product) => (needsRestock(product) ? <StockBadge product={product} /> : product.quantity),
    phoneRender: (product) => <StockBadge product={product} quiet />,
  },
  { key: "purchaseRate", header: "Cost", sortable: true, numeric: true, showFrom: "xl", render: (product) => formatAmount(product.purchaseRate) },
  { key: "wholesalePrice", header: "Wholesale", sortable: true, numeric: true, showFrom: "xl", render: (product) => formatAmount(product.wholesalePrice) },
  { key: "retailPrice", header: "Price", sortable: true, numeric: true, phone: "figure", render: (product) => formatAmount(product.retailPrice) },
  {
    key: "margin",
    header: "Margin",
    numeric: true,
    showFrom: "lg",
    render: (product) => formatPercent(grossMargin(product.retailPrice, product.purchaseRate)),
  },
];

export default function ProductTable({ products, query, sort, onSort, onOpen }) {
  return (
    <DataTable
      columns={columns(query)}
      rows={products}
      sort={sort}
      onSort={onSort}
      onRowClick={onOpen}
      density="compact"
      emptyMessage="No products match. Clear the search or filters, or add a new product."
    />
  );
}
