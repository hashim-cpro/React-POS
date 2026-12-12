import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/Button";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import { formatMoney } from "../../lib/format";
import BillTypeSelector from "./BillTypeSelector";
import CartItem from "./CartItem";
import { checkout, clearCart, selectCartLines, selectCartTotal } from "./cartSlice";
import PaymentPanel from "./PaymentPanel";

export default function CurrentCart({ onCheckout }) {
  const dispatch = useDispatch();
  const lines = useSelector(selectCartLines);
  const total = useSelector(selectCartTotal);
  const [paying, setPaying] = useState(false);

  const clear = () => {
    dispatch(clearCart());
    setPaying(false);
  };

  const complete = (payments) => {
    onCheckout(dispatch(checkout(payments)));
    setPaying(false);
  };

  return (
    <Card className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-text-primary">Current Cart</h2>
        {lines.length > 0 && (
          <Button variant="secondary" className="text-sm" onClick={clear}>
            Clear Cart
          </Button>
        )}
      </div>

      <BillTypeSelector />

      <div className="space-y-3">
        {lines.map((line) => (
          <CartItem key={line.id} line={line} />
        ))}

        {lines.length === 0 && <EmptyState className="py-4">Cart is empty</EmptyState>}

        {lines.length > 0 && (
          <div className="border-t pt-3 mt-3">
            <div className="flex justify-between items-center font-bold mb-4">
              <p>Total</p>
              <p>{formatMoney(total)}</p>
            </div>
            {paying ? (
              <PaymentPanel onComplete={complete} />
            ) : (
              <Button className="w-full" onClick={() => setPaying(true)}>
                Proceed to Payment
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
