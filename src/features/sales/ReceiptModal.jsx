import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import Receipt from "./Receipt";

const PRINT_STYLE = "@page { size: 80mm 297mm; margin: 0; } @media print { body { margin: 0; padding: 0; } }";

export default function ReceiptModal({ sale, onClose }) {
  const receiptRef = useRef(null);
  const print = useReactToPrint({ contentRef: receiptRef, pageStyle: PRINT_STYLE });

  return (
    <Modal title="Receipt Preview" titleClassName="text-xl font-bold mb-4" className="p-6 max-w-md" onClose={onClose}>
      <div className="border rounded-lg p-4 mb-4 overflow-auto max-h-[60vh]">
        <Receipt ref={receiptRef} sale={sale} />
      </div>
      <div className="flex justify-end space-x-3">
        <Button variant="secondary" onClick={() => print()}>
          Save as PDF
        </Button>
        <Button onClick={() => print()}>Print Receipt</Button>
      </div>
    </Modal>
  );
}
