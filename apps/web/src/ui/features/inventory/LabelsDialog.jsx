import { useRef } from "react";
import { PrinterIcon } from "@heroicons/react/24/outline";
import { useReactToPrint } from "react-to-print";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import ShelfLabel from "./ShelfLabel";

const PAGE_STYLE = "@page { margin: 8mm; } @media print { body { margin: 0; } }";

export default function LabelsDialog({ products, onClose }) {
  const sheetRef = useRef(null);
  const print = useReactToPrint({ contentRef: sheetRef, pageStyle: PAGE_STYLE, onAfterPrint: onClose });
  return (
    <Dialog
      title="Shelf labels"
      description={`${products.length} ${products.length === 1 ? "label" : "labels"}`}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" shortcut={shortcuts.close} onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" icon={PrinterIcon} onClick={() => print()}>
            Print labels
          </Button>
        </>
      }
    >
      <div ref={sheetRef} className="grid grid-cols-2 gap-2 bg-paper p-2 md:grid-cols-3">
        {products.map((product) => (
          <ShelfLabel key={product.id} product={product} />
        ))}
      </div>
    </Dialog>
  );
}
