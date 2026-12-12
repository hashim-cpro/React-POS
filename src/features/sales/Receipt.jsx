import { forwardRef } from "react";
import { appConfig } from "../../app/config";
import Barcode from "../../components/Barcode";
import DetailRow from "../../components/DetailRow";
import Text from "../../components/Text";
import { formatCurrency, formatDateTime } from "../../lib/format";
import { sumBy } from "../../lib/math";
import { paymentMethodLabel } from "./paymentMethods";

const Receipt = forwardRef(function Receipt({ sale }, ref) {
  const { store } = appConfig;
  const subtotal = sumBy(sale.items, (item) => item.unitPrice * item.quantity);

  return (
    <div ref={ref} className="mx-auto max-w-[80mm] space-y-4 bg-paper p-4 text-sm text-ink">
      <div className="text-center">
        <Text variant="title">{appConfig.name}</Text>
        <Text>{store.address}</Text>
        <Text>Tel: {store.phone}</Text>
        <Text>{store.email}</Text>
      </div>

      <div>
        <Text>Date: {formatDateTime(sale.date)}</Text>
        <Text>Receipt #: {sale.id}</Text>
        <Barcode value={sale.id} width={1} height={30} fontSize={8} />
      </div>

      <table className="w-full">
        <thead>
          <tr className="border-y border-ink">
            <th className="py-1 text-left">Item</th>
            <th className="py-1 text-right">Qty</th>
            <th className="py-1 text-right">Price</th>
            <th className="py-1 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item) => (
            <tr key={item.id}>
              <td className="py-1">{item.name}</td>
              <td className="py-1 text-right">{item.quantity}</td>
              <td className="py-1 text-right">{formatCurrency(item.finalPrice)}</td>
              <td className="py-1 text-right">{formatCurrency(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="space-y-1 border-t border-ink pt-2">
        <DetailRow label="Subtotal" value={formatCurrency(subtotal)} />
        <DetailRow label="Discount" value={formatCurrency(subtotal - sale.total)} />
        <DetailRow label="Total" value={formatCurrency(sale.total)} emphasis />
        {sale.payments.map((payment, index) => (
          <DetailRow key={index} label={paymentMethodLabel(payment.method)} value={formatCurrency(payment.amount)} />
        ))}
      </div>

      <div className="text-center text-xs">
        <Text className="font-bold">Return Policy</Text>
        <Text>{store.returnPolicy}</Text>
      </div>

      <div className="border-t border-ink pt-2 text-center">
        <Text className="font-bold">Thank you for your purchase!</Text>
        <Text className="text-xs">{store.website}</Text>
      </div>
    </div>
  );
});

export default Receipt;
