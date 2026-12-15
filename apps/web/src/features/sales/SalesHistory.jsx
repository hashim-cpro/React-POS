import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { listShortcuts, shortcuts } from "../../app/shortcuts";
import Overlay from "../../components/Overlay";
import useShellBreakpoint from "../../layout/useShellBreakpoint";
import useShortcut from "../../hooks/useShortcut";
import useToast from "../../hooks/useToast";
import { countLabel, formatAmount, formatMoney } from "../../lib/format";
import { sumBy } from "../../lib/math";
import ListView from "../views/ListView";
import useListView from "../views/useListView";
import BillPeek from "./BillPeek";
import { billProfit } from "./billFigures";
import { historyCells } from "./historyCells";
import HistorySummary from "./HistorySummary";
import { paymentUndone, recordPayment } from "../../data/sales/commands";
import { selectSales } from "./salesSlice";
import { salesHistoryList } from "./salesHistoryList";
import useReceiptPrinter from "./useReceiptPrinter";

const CONTEXT = {};

const FOOT_HINT = [
  { combos: [listShortcuts.rowUp, listShortcuts.rowDown], label: "move" },
  { combos: [listShortcuts.openRow], label: "open" },
  { combos: [listShortcuts.foldGroup, listShortcuts.unfoldGroup], label: "fold day" },
  { combos: [shortcuts.printReceipt], label: "reprint" },
];

const groupMeta = (rows) => `${countLabel(rows.length, "bill")} · profit ${formatAmount(sumBy(rows, billProfit))}`;

export default function SalesHistory() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const showToast = useToast();
  const sales = useSelector(selectSales);
  const listView = useListView(salesHistoryList, sales, CONTEXT);
  const peekBeside = useShellBreakpoint("xl");
  const [openId, setOpenId] = useState(null);
  const { print, receipt } = useReceiptPrinter();
  const open = sales.find((sale) => sale.id === openId) ?? null;

  useShortcut(shortcuts.printReceipt, () => print(open ?? sales[0]), { enabled: sales.length > 0 });

  const takePayment = (sale) => {
    const amount = sale.due;
    dispatch(recordPayment(sale, amount));
    showToast({
      message: `Payment recorded · ${formatMoney(amount)} cash`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(paymentUndone(sale)) }],
    });
  };

  const peek = open && (
    <BillPeek
      sale={open}
      onClose={() => setOpenId(null)}
      onRecordPayment={() => takePayment(open)}
      onReturn={() => navigate("/sales/returns", { state: { bill: open.id } })}
      onReprint={() => print(open)}
    />
  );

  return (
    <div className="flex flex-1 flex-col gap-4 @lg:min-h-0">
      <HistorySummary listView={listView} />
      <div className="flex flex-1 gap-4 @lg:min-h-0">
        <ListView
          listView={listView}
          cells={historyCells}
          groupMeta={groupMeta}
          footHint={FOOT_HINT}
          onOpen={(sale) => setOpenId(sale.id)}
          emptyState={{ title: "No bills yet", meta: "Completed sales and returns show up here." }}
        />
        {peekBeside && peek && <div className="flex min-h-0 w-[320px] shrink-0">{peek}</div>}
      </div>
      {!peekBeside && peek && (
        <Overlay label="Bill" onClose={() => setOpenId(null)} className="items-stretch justify-center p-0 md:p-4" panelClassName="flex h-full w-full max-w-[560px]">
          {peek}
        </Overlay>
      )}
      {receipt}
    </div>
  );
}
