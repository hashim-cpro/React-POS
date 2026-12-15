import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import Receipt from "./Receipt";

const PRINT_STYLE = "@page { size: 80mm auto; margin: 0; } @media print { body { margin: 0; padding: 0; } }";

export default function useReceiptPrinter(onAfterPrint) {
  const receiptRef = useRef(null);
  const [job, setJob] = useState(null);
  const printNow = useReactToPrint({
    contentRef: receiptRef,
    pageStyle: PRINT_STYLE,
    onAfterPrint: () => requestAnimationFrame(() => onAfterPrint?.()),
  });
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
