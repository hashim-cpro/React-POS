import { nextDocumentNumber, post, reverse } from "@orderup/books";
import { createId } from "@orderup/sync";
import { actor, runCommand } from "../commands";
import { toPaisa, today } from "../money";
import { methodIdForPaidFrom, repeatsValue } from "./expenses";

const FALLBACK_CATEGORY = /other|misc/i;

const categoryFor = async (engine, name) => {
  const categories = await engine.rows("expense_categories");
  const wanted = (name ?? "").trim() || "Other";
  const existing = categories.find((category) => category.name.toLowerCase() === wanted.toLowerCase());
  if (existing) return existing;
  const fallback = categories.find((category) => FALLBACK_CATEGORY.test(category.name)) ?? categories[0];
  return engine.insert("expense_categories", { name: wanted, accountId: fallback.accountId });
};

const postExpense = async (engine, who, id, expense) => {
  const category = await categoryFor(engine, expense.category);
  const date = (expense.date || today()).slice(0, 10);
  await post(
    engine,
    {
      table: "expenses",
      header: {
        id,
        number: await nextDocumentNumber(engine, who.deviceId, "expenses"),
        date,
        status: "draft",
        categoryId: category.id,
        amount: toPaisa(expense.amount),
        taxAmount: 0,
        methodId: methodIdForPaidFrom(expense.paidFrom),
        note: expense.description || null,
        repeats: repeatsValue(expense.repeats),
      },
    },
    who.postedBy
  );
};

const undoExpense = (engine, who, id) => reverse(engine, { table: "expenses", id, reason: "Removed", date: today(), ...who });

export const expenseAdded = (expense) => (dispatch, getState) => {
  const id = createId();
  const who = actor(getState());
  runCommand((engine) => postExpense(engine, who, id, expense));
  return { ...expense, id };
};

export const expenseRemoved = (id) => (dispatch, getState) => {
  const who = actor(getState());
  return runCommand((engine) => undoExpense(engine, who, id));
};

export const expenseRestored = (expense) => expenseAdded(expense);

export const expenseUpdated = ({ id, ...expense }) => (dispatch, getState) => {
  const who = actor(getState());
  return runCommand(async (engine) => {
    await undoExpense(engine, who, id);
    await postExpense(engine, who, createId(), expense);
  });
};

export const categoryAdded = (name) => () => runCommand((engine) => categoryFor(engine, name));
