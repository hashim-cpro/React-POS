import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/Button";
import Card from "../../components/Card";
import DetailRow from "../../components/DetailRow";
import EmptyState from "../../components/EmptyState";
import FormField from "../../components/FormField";
import Select from "../../components/Select";
import { formatCurrency } from "../../lib/format";
import CartItem from "./CartItem";
import { billTypeChanged, clearCart, selectBillType, selectCartLines, selectCartTotal } from "./cartSlice";
import PaymentPanel from "./PaymentPanel";

const BILL_TYPES = [
  { value: "retail", label: "Retail" },
  { value: "wholesale", label: "Wholesale" },
];

export default function CartPanel({ onCheckout }) {
  const dispatch = useDispatch();
  const lines = useSelector(selectCartLines);
  const total = useSelector(selectCartTotal);
  const billType = useSelector(selectBillType);
  const [paying, setPaying] = useState(false);

  const clear = () => {
    setPaying(false);
    dispatch(clearCart());
  };

  const complete = (sale) => {
    setPaying(false);
    onCheckout(sale);
  };

  return (
    <Card
      title="Current Cart"
      actions={
        lines.length > 0 && (
          <Button variant="secondary" size="sm" onClick={clear}>
            Clear Cart
          </Button>
        )
      }
    >
      <div className="space-y-3">
        <FormField
          label="Bill Type"
          as={Select}
          options={BILL_TYPES}
          value={billType}
          onChange={(event) => dispatch(billTypeChanged(event.target.value))}
        />
        {lines.map((line) => (
          <CartItem key={line.id} line={line} />
        ))}
        {lines.length === 0 ? (
          <EmptyState>Cart is empty</EmptyState>
        ) : (
          <div className="space-y-4 border-t border-border pt-3">
            <DetailRow label="Total" value={formatCurrency(total)} emphasis />
            {paying ? (
              <PaymentPanel onComplete={complete} />
            ) : (
              <Button block onClick={() => setPaying(true)}>
                Proceed to Payment
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
