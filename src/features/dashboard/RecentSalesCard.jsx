import Badge from "../../components/Badge";
import DataTable from "../../components/DataTable";
import Money from "../../components/Money";
import { billNumber } from "../sales/salesSlice";
import { saleStatus, saleTime } from "./dashboardStats";
import TableCard from "./TableCard";

const columns = [
  { key: "bill", header: "Bill", primary: true, phone: "title", className: "min-w-0", render: billNumber },
  { key: "time", header: "Time", phone: "meta", render: saleTime },
  { key: "customer", header: "Customer", phone: "meta", className: "max-w-[110px] truncate", render: (sale) => sale.customerName },
  {
    key: "status",
    header: "Status",
    phone: "meta",
    render: (sale) => {
      const { label, tone } = saleStatus(sale);
      return <Badge tone={tone}>{label}</Badge>;
    },
  },
  { key: "total", header: "Total", numeric: true, phone: "figure", render: (sale) => <Money value={sale.total} symbol={false} /> },
];

export default function RecentSalesCard({ sales }) {
  return (
    <TableCard title="Recent sales" link={{ to: "/sales/history", label: "Sales history" }}>
      <DataTable columns={columns} rows={sales} density="compact" emptyMessage="Completed sales show up here." className="rounded-none border-0 shadow-none" />
    </TableCard>
  );
}
