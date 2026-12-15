import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { desktopBridge } from "../../services/appwrite";
import { printableHtml } from "../../lib/printableHtml";
import Receipt from "./Receipt";

const PRINT_STYLE = "@page { size: 80mm auto; margin: 0; } @media print { body { margin: 0; padding: 0; } }";

export default function useReceiptPrinter(onAfterPrint) {
  const receiptRef = useRef(null);
  const [job, setJob] = useState(null);
  const printInBrowser = useReactToPrint({
    contentRef: receiptRef,
    pageStyle: PRINT_STYLE,
    onAfterPrint: () => requestAnimationFrame(() => onAfterPrint?.()),
  });
  const printNow = () => {
    const desktop = desktopBridge();
    if (!desktop || !receiptRef.current) return printInBrowser();
    desktop
      .printReceipt(printableHtml(receiptRef.current, PRINT_STYLE))
      .catch((error) => console.error("The receipt printer did not respond", error))
      .finally(() => onAfterPrint?.());
  };
  const printRef = useRef(printNow);

  useLayoutEffect(() => {
    printRef.current = printNow;
  });

  useEffect(() => {
    if (job) printRef.current();
  }, [job]);

  const print = useCallback((sale) => setJob({ sale, at: Date.now() }), []);

  const receipt = job && (
    <div className="hidden">
      <Receipt ref={receiptRef} sale={job.sale} />
    </div>
  );

  return { print, receipt };
}
