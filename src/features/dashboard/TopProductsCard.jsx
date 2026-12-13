import DataTable from "../../components/DataTable";
import ProductName from "../inventory/ProductName";
import ShareCell from "./ShareCell";
import TableCard from "./TableCard";

export default function TopProductsCard({ products, noun }) {
  const max = products[0]?.total ?? 0;
  const columns = [
    { key: "name", header: "Product", primary: true, phone: "title", className: "max-w-[170px]", render: (product) => <ProductName name={product.name} lines={1} /> },
    { key: "quantity", header: "Qty", numeric: true, phone: "meta" },
    { key: "total", header: "Sales", numeric: true, phone: "figure", render: (product) => <ShareCell value={product.total} max={max} /> },
  ];
  return (
    <TableCard title={`Top products ${noun}`} link={{ to: "/sales/history", label: "Items view" }}>
      <DataTable columns={columns} rows={products} density="compact" emptyMessage="Products sold show up here." className="rounded-none border-0 shadow-none" />
    </TableCard>
  );
}
