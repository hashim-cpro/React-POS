import { TrashIcon } from "@heroicons/react/24/outline";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import DataTable from "../../components/DataTable";
import { formatAmount, formatMoney } from "../../lib/format";
import ProductName from "../inventory/ProductName";

export default function BillLines({ lines, onRemove }) {
  const columns = [
    {
      key: "product",
      header: "Product",
      primary: true,
      phone: "title",
      render: (line) => <ProductName name={line.product.name} className="text-product" />,
    },
    { key: "quantity", header: "Qty", numeric: true, phone: "meta", render: (line) => `${line.quantity} ×` },
    {
      key: "costPerUnit",
      header: "Cost each",
      numeric: true,
      phone: "meta",
      render: (line) => (
        <span className="inline-flex items-center gap-2">
          {line.costPerUnit !== line.product.purchaseRate && (
            <Badge tone="warning" dot={false}>
              was {formatMoney(line.product.purchaseRate)}
            </Badge>
          )}
          {formatAmount(line.costPerUnit)}
        </span>
      ),
    },
    { key: "total", header: "Total", numeric: true, phone: "figure", render: (line) => formatAmount(line.quantity * line.costPerUnit) },
    {
      key: "remove",
      header: "",
      phone: "meta",
      render: (line) => <Button variant="ghost" size="sm" icon={TrashIcon} aria-label={`Remove ${line.product.name}`} onClick={() => onRemove(line.id)} />,
    },
  ];

  return <DataTable columns={columns} rows={lines} density="compact" emptyMessage="Pick a product above, set the quantity and cost, then press Enter." />;
}
