import { PARTY_ACCOUNTS, postingContextFrom, type PostingContext } from "@orderup/domain";
import type { Engine } from "@orderup/sync";

export const loadPostingContext = async (engine: Engine, postedBy?: string): Promise<PostingContext> => {
  const [accounts, paymentMethods, expenseCategories] = await Promise.all([
    engine.rows("accounts"),
    engine.rows("payment_methods"),
    engine.rows("expense_categories"),
  ]);
  return postingContextFrom({ accounts, paymentMethods, expenseCategories, ...(postedBy ? { postedBy } : {}) });
};

export const partyAccounts = async (engine: Engine): Promise<string[]> => {
  const context = await loadPostingContext(engine);
  return PARTY_ACCOUNTS.flatMap((key) => {
    const id = context.accounts[key];
    return id ? [id] : [];
  });
};
