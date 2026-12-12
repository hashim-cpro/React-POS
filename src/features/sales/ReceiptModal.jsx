import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { PrinterIcon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import Receipt from "./Receipt";

const PRINT_STYLE = "@page { size: 80mm 297mm; margin: 0; } @media print { body { margin: 0; padding: 0; } }";

export default function ReceiptModal({ sale, onClose }) {
  const receiptRef = useRef(null);
  const print = useReactToPrint({ content: () => receiptRef.current, pageStyle: PRINT_STYLE });

  return (
    <Modal title="Receipt Preview" size="sm" onClose={onClose}>
      <div className="mb-4 max-h-[60vh] overflow-auto rounded-card border border-border">
        <Receipt ref={receiptRef} sale={sale} />
      </div>
      <div className="flex justify-end">
        <Button icon={PrinterIcon} onClick={print}>
          Print / Save as PDF
        </Button>
      </div>
    </Modal>
  );
}
