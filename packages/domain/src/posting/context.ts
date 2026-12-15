import { PARTY_ACCOUNTS, type SystemAccountKey } from "../accounts/systemAccounts.ts";
import { PostingError } from "../errors.ts";

export interface PostingContext {
  accounts: Readonly<Partial<Record<SystemAccountKey, string>>>;
  paymentMethodAccounts: Readonly<Record<string, string>>;
  expenseCategoryAccounts: Readonly<Record<string, string>>;
  postedBy?: string;
  branchId?: string;
}

export const systemAccount = (context: PostingContext, key: SystemAccountKey): string => {
  const accountId = context.accounts[key];
  if (!accountId) throw new PostingError(`No account is set up for the system key "${key}"`);
  return accountId;
};

export const methodAccount = (context: PostingContext, methodId: string): string => {
  const accountId = context.paymentMethodAccounts[methodId];
  if (!accountId) throw new PostingError(`Payment method "${methodId}" has no account`);
  return accountId;
};

export const expenseCategoryAccount = (context: PostingContext, categoryId: string): string => {
  const accountId = context.expenseCategoryAccounts[categoryId];
  if (!accountId) throw new PostingError(`Expense category "${categoryId}" has no account`);
  return accountId;
};

export const partyAccountIds = (context: PostingContext): string[] =>
  PARTY_ACCOUNTS.flatMap((key) => {
    const accountId = context.accounts[key];
    return accountId ? [accountId] : [];
  });
