import { forwardRef } from "react";
import { appConfig } from "../../../lib/appConfig";
import Barcode from "../../components/Barcode";
import { formatMoney, formatTimestamp } from "../../../lib/format";
import { paymentMethodLabel } from "./paymentMethods";
import ReceiptRow from "./ReceiptRow";
import { billNumber } from "./salesSlice";

const Receipt = forwardRef(function Receipt({ sale }, ref) {
  const { store } = appConfig;
  const isReturn = sale.type === "return";
  const subtotal = sale.subtotal ?? sale.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  return (
    <div ref={ref} className="mx-auto max-w-[80mm] bg-paper p-4 font-sans text-[12px] leading-[16px] text-ink">
      <div className="mb-4 text-center">
        <h1 className="text-[18px] font-bold leading-[24px]">{appConfig.name}</h1>
        <p>{store.address}</p>
        <p>Tel: {store.phone}</p>
        <p>{store.email}</p>
      </div>

      <div className="mb-4">
        <p>{formatTimestamp(sale.date)}</p>
        <p>
          {isReturn ? "Return" : "Receipt"} {billNumber(sale)}
          {sale.returnOfNumber && ` · for #${sale.returnOfNumber}`}
        </p>
        {sale.partyName && <p>Customer: {sale.partyName}</p>}
        <div className="my-2">
          <Barcode value={String(sale.number ?? sale.id)} width={1} height={30} fontSize={8} />
        </div>
      </div>

      <table className="mb-4 w-full">
        <thead>
          <tr className="border-b border-t border-ink">
            <th className="py-1 text-left">Item</th>
            <th className="py-1 text-right">Qty</th>
            <th className="py-1 text-right">Price</th>
            <th className="py-1 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item) => (
            <tr key={item.id} className="align-top">
              <td className="py-1 text-left">{item.name}</td>
              <td className="py-1 text-right">{item.quantity}</td>
              <td className="py-1 text-right">{formatMoney(item.unitPrice)}</td>
              <td className="py-1 text-right">{formatMoney(item.lineTotal ?? item.quantity * item.unitPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mb-4 border-t border-ink pt-2">
        {!isReturn && <ReceiptRow label="Subtotal" value={formatMoney(subtotal)} />}
        {sale.discount > 0 && <ReceiptRow label="Discount" value={formatMoney(-sale.discount)} />}
        {sale.credit && <ReceiptRow label={`Return credit #${sale.credit.number}`} value={formatMoney(-sale.credit.amount)} />}
        <ReceiptRow label={isReturn ? "Refund" : "Total"} value={formatMoney(sale.total)} className="font-bold" />
        {sale.payments.map((payment, index) => (
          <ReceiptRow key={index} label={paymentMethodLabel(payment.method)} value={formatMoney(payment.amount)} />
        ))}
        {sale.due > 0 && <ReceiptRow label="On account" value={formatMoney(sale.due)} className="font-bold" />}
      </div>

      <div className="mb-4 text-center">
        <p className="mb-1 font-bold">Return policy</p>
        <p>{store.returnPolicy}</p>
      </div>

      <div className="border-t border-ink pt-2 text-center">
        <p className="font-bold">Thank you for shopping with us</p>
        <p>{store.website}</p>
      </div>
    </div>
  );
});

export default Receipt;
