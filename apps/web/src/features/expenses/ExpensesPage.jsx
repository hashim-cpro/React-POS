import { useCallback, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { format, parseISO } from "date-fns";
import { TrashIcon } from "@heroicons/react/24/outline";
import { listShortcuts, shortcuts } from "../../app/shortcuts";
import Page from "../../components/Page";
import useToast from "../../hooks/useToast";
import { formatAmount, toMonthInput } from "../../lib/format";
import { sumBy } from "../../lib/math";
import TopBarActions from "../../layout/TopBarActions";
import { selectSales } from "../sales/salesSlice";
import ListView from "../views/ListView";
import useListView from "../views/useListView";
import CategoryBreakdown from "./CategoryBreakdown";
import DailySpend from "./DailySpend";
import DueAmount from "./DueAmount";
import ExpenseDialog from "./ExpenseDialog";
import ExpensesSummary from "./ExpensesSummary";
import { categoryBreakdown, dailySpend, dueSoon, expenseFigures, monthBounds, monthExpenses } from "./expenseStats";
import { expensesList } from "./expensesList";
import { expenseAdded, expenseRemoved, expenseRestored } from "../../data/expenses/commands";
import { selectExpenseCategories, selectExpenses } from "./expensesSlice";
import MonthSwitcher from "./MonthSwitcher";
import QuickAddExpense from "./QuickAddExpense";

const FOOT_HINT = [
  { combos: [listShortcuts.rowUp, listShortcuts.rowDown], label: "move" },
  { combos: [listShortcuts.openRow], label: "edit" },
  { combos: [listShortcuts.deleteRows], label: "delete" },
];

const dueText = (inDays) => (inDays === 0 ? "due today" : `due in ${inDays} ${inDays === 1 ? "day" : "days"}`);

export default function ExpensesPage() {
  const dispatch = useDispatch();
  const showToast = useToast();
  const expenses = useSelector(selectExpenses);
  const categories = useSelector(selectExpenseCategories);
  const sales = useSelector(selectSales);
  const quickAddRef = useRef(null);
  const [month, setMonth] = useState(() => toMonthInput());
  const [editing, setEditing] = useState(null);
  const bounds = monthBounds(month);
  const monthName = format(parseISO(`${month}-01`), "MMMM");
  const isCurrentMonth = month === toMonthInput();

  const rows = useMemo(() => monthExpenses(expenses, month), [expenses, month]);
  const breakdown = useMemo(() => categoryBreakdown(expenses, month), [expenses, month]);
  const figures = useMemo(() => expenseFigures(expenses, sales, month), [expenses, sales, month]);
  const days = useMemo(() => dailySpend(expenses, month), [expenses, month]);
  const swatches = useMemo(() => [...new Set([...breakdown.map((entry) => entry.name), ...categories])], [breakdown, categories]);
  const context = useMemo(() => ({ swatches: { category: swatches } }), [swatches]);
  const listView = useListView(expensesList, rows, context);
  const categoryFilter = listView.view.filters?.find((filter) => filter.field === "category");
  const activeCategory = categoryFilter?.value?.length === 1 ? categoryFilter.value[0] : null;

  const leadRows = useMemo(
    () =>
      isCurrentMonth
        ? dueSoon(expenses).map(({ expense, due, inDays }) => ({
            ...expense,
            id: `due-${expense.id}`,
            date: due.toISOString(),
            description: [expense.description, dueText(inDays)].filter(Boolean).join(" · "),
            dueFrom: expense,
          }))
        : [],
    [expenses, isCurrentMonth]
  );

  const record = useCallback((due) => {
    const { category, description, paidFrom, repeats, amount } = due.dueFrom;
    const added = dispatch(expenseAdded({ category, description, paidFrom, repeats, amount, date: new Date().toISOString() }));
    showToast({
      message: `Recorded ${due.category} · ${formatAmount(due.amount)}`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(expenseRemoved(added.id)) }],
    });
  }, [dispatch, showToast]);

  const remove = (targets, clearSelection) => {
    targets.forEach((expense) => dispatch(expenseRemoved(expense.id)));
    clearSelection?.();
    showToast({
      message: targets.length === 1 ? `Deleted ${targets[0].category} · ${formatAmount(targets[0].amount)}` : `Deleted ${targets.length} expenses`,
      actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => [...targets].reverse().forEach((expense) => dispatch(expenseRestored(expense))) }],
    });
  };

  const cells = useMemo(
    () => ({
      amount: (row, value) => (row.dueFrom ? <DueAmount row={row} value={value} onRecord={record} /> : formatAmount(value)),
    }),
    [record]
  );

  const pickCategory = (name) =>
    activeCategory === name ? listView.actions.removeFilter(categoryFilter) : listView.actions.upsertFilter({ field: "category", op: "in", value: [name] });

  const closeEditor = () => {
    setEditing(null);
    quickAddRef.current?.focus();
  };

  return (
    <Page className="gap-4">
      <TopBarActions from="sm">
        <MonthSwitcher month={month} onChange={setMonth} />
      </TopBarActions>
      <QuickAddExpense ref={quickAddRef} />
      <ExpensesSummary figures={figures} monthName={monthName} />
      <div className="grid min-h-0 flex-1 gap-4 @xl:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
        <div className="flex min-h-0 flex-col gap-4">
          <CategoryBreakdown entries={breakdown} swatches={swatches} previousLabel={figures.previousLabel} activeCategory={activeCategory} onPick={pickCategory} />
          <DailySpend days={days} start={bounds.start} isCurrentMonth={isCurrentMonth} />
        </div>
        <ListView
          listView={listView}
          cells={cells}
          leadRows={leadRows}
          autoFocus={false}
          onOpen={setEditing}
          onDelete={remove}
          bulkActions={(selected, clear) => [{ label: "Delete", icon: TrashIcon, tone: "danger", shortcut: listShortcuts.deleteRows, onClick: () => remove(selected, clear) }]}
          footFigure={(visible) => (
            <span>
              {visible.length} {visible.length === 1 ? "expense" : "expenses"} in {monthName} <b>{formatAmount(sumBy(visible, (expense) => expense.amount))}</b>
            </span>
          )}
          footHint={FOOT_HINT}
          emptyState={{ title: `Nothing spent in ${monthName}`, meta: "Add an expense above and it shows up here." }}
        />
      </div>
      {editing && <ExpenseDialog key={editing.id} expense={editing} onClose={closeEditor} />}
    </Page>
  );
}
