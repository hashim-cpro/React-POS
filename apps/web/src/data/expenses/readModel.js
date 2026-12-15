import { expensesLoaded } from "../../features/expenses/expensesSlice";
import { defineReadModel } from "../readModels";
import { expenseToLegacy } from "./expenses";

const ACTIVE = "status = 'posted' AND id NOT IN (SELECT sourceId FROM reversals WHERE status != 'rejected')";

export default defineReadModel({
  name: "expenses",
  tables: ["expenses", "expense_categories", "reversals"],
  loaded: expensesLoaded,
  async load(engine) {
    const [expenses, categories] = await Promise.all([
      engine.query(`SELECT * FROM expenses WHERE ${ACTIVE} ORDER BY date DESC, createdAt DESC`),
      engine.query("SELECT id, name FROM expense_categories WHERE deletedAt IS NULL ORDER BY name"),
    ]);
    const names = new Map(categories.map((category) => [category.id, category.name]));
    return { expenses: expenses.map((expense) => expenseToLegacy(expense, names.get(expense.categoryId))), categories: categories.map((category) => category.name) };
  },
});
