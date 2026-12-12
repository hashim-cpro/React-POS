import { forwardRef } from "react";
import { appConfig } from "../../app/config";
import Barcode from "../../components/Barcode";
import { formatMoney, formatTimestamp } from "../../lib/format";
import { sumBy, unique } from "../../lib/math";
import { paymentMethodLabel } from "./paymentMethods";
import ReceiptRow from "./ReceiptRow";

const Receipt = forwardRef(function Receipt({ sale }, ref) {
  const { store } = appConfig;
  const subtotal = sumBy(sale.items, (item) => item.quantity * item.unitPrice);
  const paymentMethods = unique(sale.payments.map((payment) => paymentMethodLabel(payment.method))).join(", ");

  return (
    <div ref={ref} className="mx-auto max-w-[80mm] bg-paper p-4 font-sans text-[12px] leading-[16px] text-ink">
      <div className="text-center mb-4">
        <h1 className="text-[18px] font-bold leading-[24px]">{appConfig.name}</h1>
        <p>{store.address}</p>
        <p>Tel: {store.phone}</p>
        <p>{store.email}</p>
      </div>

      <div className="mb-4">
        <p>Date: {formatTimestamp(sale.date)}</p>
        <p>Receipt #: {sale.id}</p>
        <div className="my-2">
          <Barcode value={sale.id} width={1} height={30} fontSize={8} />
        </div>
      </div>

      <table className="w-full mb-4">
        <thead>
          <tr className="border-t border-b border-ink">
            <th className="text-left py-1">Item</th>
            <th className="text-right py-1">Qty</th>
            <th className="text-right py-1">Price</th>
            <th className="text-right py-1">Total</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item) => (
            <tr key={item.id}>
              <td className="text-left py-1">{item.name}</td>
              <td className="text-right py-1">{item.quantity}</td>
              <td className="text-right py-1">{formatMoney(item.unitPrice)}</td>
              <td className="text-right py-1">{formatMoney(item.lineTotal ?? item.quantity * item.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-ink pt-2 mb-4">
        <ReceiptRow label="Subtotal:" value={formatMoney(subtotal)} />
        {subtotal > sale.total && <ReceiptRow label="Discount:" value={formatMoney(sale.total - subtotal)} />}
        <ReceiptRow label="Total:" value={formatMoney(sale.total)} className="font-bold" />
        <ReceiptRow label="Payment Method:" value={paymentMethods} className="mt-2" />
      </div>

      <div className="mb-4 text-center">
        <p className="font-bold mb-1">Return Policy</p>
        <p>{store.returnPolicy}</p>
      </div>

      <div className="text-center border-t border-ink pt-2">
        <p className="font-bold">Thank you for your purchase!</p>
        <p>{store.website}</p>
      </div>
    </div>
  );
});

export default Receipt;
