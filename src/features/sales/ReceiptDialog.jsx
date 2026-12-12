import { useRef } from "react";
import { PrinterIcon } from "@heroicons/react/24/outline";
import { useReactToPrint } from "react-to-print";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Receipt from "./Receipt";

const PRINT_STYLE = "@page { size: 80mm 297mm; margin: 0; } @media print { body { margin: 0; padding: 0; } }";

export default function ReceiptDialog({ sale, onClose }) {
  const receiptRef = useRef(null);
  const print = useReactToPrint({ contentRef: receiptRef, pageStyle: PRINT_STYLE });

  return (
    <Dialog
      title="Receipt"
      description={`Sale #${sale.id}`}
      onClose={onClose}
      footer={
        <Button variant="primary" icon={PrinterIcon} shortcut="Enter" onClick={() => print()} data-autofocus>
          Print receipt
        </Button>
      }
    >
      <div className="max-h-[60vh] overflow-auto rounded-md border">
        <Receipt ref={receiptRef} sale={sale} />
      </div>
    </Dialog>
  );
}
