import DataTable from "../../components/DataTable";
import ShareCell from "./ShareCell";
import TableCard from "./TableCard";

export default function TopCustomersCard({ customers, noun, className }) {
  const max = customers[0]?.total ?? 0;
  const columns = [
    { key: "name", header: "Customer", primary: true, phone: "title" },
    { key: "bills", header: "Bills", numeric: true, phone: "meta" },
    { key: "total", header: "Sales", numeric: true, phone: "figure", render: (customer) => <ShareCell value={customer.total} max={max} /> },
  ];
  return (
    <TableCard title={`Top customers ${noun}`} link={{ to: "/sales/history", label: "Sales history" }} className={className}>
      <DataTable columns={columns} rows={customers} density="compact" emptyMessage="Sales to named customers show up here." className="rounded-none border-0 shadow-none" />
    </TableCard>
  );
}
