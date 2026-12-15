import type { ValidationContext } from "./context.ts";
import type { PostingContext } from "../posting/context.ts";
import type {
  CashCountDocument,
  CashMovementDocument,
  ChequeEventDocument,
  ExpenseDocument,
  InstalmentPlanDocument,
  JournalEntryDocument,
  OpeningBalanceDocument,
  PaymentDocument,
} from "../types/documents.ts";
import type { ChequeEventKind } from "../types/money.ts";
import { isIsoDate } from "../dates.ts";
import { atLeastZero, belongsTo, check, moreThanZero, optionalDate, requiredText, wholePaisa } from "./checks.ts";
import { allocationProblems, balanceProblems } from "./invariants.ts";

export const paymentProblems = ({ header, allocations }: PaymentDocument, context: ValidationContext): string[] => {
  const basics = [...requiredText("party", header.partyId), ...requiredText("payment method", header.methodId), ...moreThanZero("amount", header.amount)];
  const chequeAccount = context.accounts.cheques_in_hand;
  const issuesCheque = header.direction === "made" && !header.chequeId && chequeAccount !== undefined && context.paymentMethodAccounts[header.methodId] === chequeAccount;
  if (allocations.length === 0) return [...basics, ...check(!issuesCheque, "a cheque payment needs its cheque")];
  const openTargets = context.openTargets;
  return [
    ...basics,
    ...check(!issuesCheque, "a cheque payment needs its cheque"),
    ...belongsTo("allocation", allocations, (row) => row.paymentId, header.id),
    ...(openTargets
      ? allocationProblems(
          allocations,
          openTargets.filter((target) => !target.partyId || target.partyId === header.partyId),
          header.amount,
        )
      : ["open documents are needed to check the allocations"]),
  ];
};

export const expenseProblems = ({ header }: ExpenseDocument): string[] => {
  const amounts = [...moreThanZero("amount", header.amount), ...atLeastZero("tax", header.taxAmount)];
  return [
    ...requiredText("expense category", header.categoryId),
    ...amounts,
    ...(amounts.length === 0 ? check(header.taxAmount <= header.amount, "tax cannot be more than the amount") : []),
    ...check(Boolean(header.methodId) || Boolean(header.partyId), "an expense needs a payment method or a party to owe"),
    ...optionalDate("due date", header.dueDate),
  ];
};

export const openingBalanceProblems = ({ header }: OpeningBalanceDocument): string[] => [
  ...requiredText("party", header.partyId),
  ...moreThanZero("amount", header.amount),
  ...optionalDate("due date", header.dueDate),
];

export const journalEntryProblems = ({ header, lines }: JournalEntryDocument): string[] => {
  const lineProblems = lines.flatMap((line, index) => [
    ...requiredText(`line ${index + 1} account`, line.accountId),
    ...check(line.debit > 0 !== line.credit > 0, `line ${index + 1} must have either a debit or a credit`),
  ]);
  return [
    ...check(lines.length >= 2, "a journal entry needs at least two lines"),
    ...belongsTo("line", lines, (row) => row.entryId, header.id),
    ...lineProblems,
    ...balanceProblems(lines),
  ];
};

const ALLOWED_FROM: Readonly<Record<ChequeEventKind, readonly string[]>> = {
  deposited: ["in_hand"],
  cleared: ["in_hand", "deposited"],
  bounced: ["in_hand", "deposited"],
  returned: ["in_hand"],
  cancelled: ["in_hand"],
};

export const chequeEventProblems = ({ header, cheque }: ChequeEventDocument): string[] => [
  ...check(cheque.id === header.chequeId, "the cheque does not match the event"),
  ...requiredText("cheque party", cheque.partyId),
  ...moreThanZero("cheque amount", cheque.amount),
  ...atLeastZero("bank charge", header.chargeAmount),
  ...check(ALLOWED_FROM[header.event].includes(cheque.status), `a cheque that is ${cheque.status.replace("_", " ")} cannot be ${header.event}`),
];

export const instalmentPlanProblems = ({ header, dues }: InstalmentPlanDocument): string[] => {
  const amounts = [
    ...moreThanZero("cash price", header.cashPrice),
    ...atLeastZero("markup", header.markupAmount),
    ...atLeastZero("down payment", header.downPayment),
    ...moreThanZero("total", header.totalAmount),
    ...dues.flatMap((due) => moreThanZero(`instalment ${due.sequence} amount`, due.amount)),
  ];
  const financed = header.totalAmount - header.downPayment;
  return [
    ...requiredText("party", header.partyId),
    ...amounts,
    ...check(Number.isSafeInteger(header.instalmentCount) && header.instalmentCount >= 1, "instalment count must be at least one"),
    ...check(isIsoDate(header.firstDueDate), "first due date must be a YYYY-MM-DD date"),
    ...belongsTo("instalment", dues, (row) => row.planId, header.id),
    ...(amounts.length > 0
      ? []
      : [
          ...check(header.totalAmount === header.cashPrice + header.markupAmount, "total must equal cash price plus markup"),
          ...check(header.downPayment < header.totalAmount, "down payment must be less than the total"),
          ...check(dues.length === header.instalmentCount, `there must be ${header.instalmentCount} instalments, got ${dues.length}`),
          ...check(dues.reduce((total, due) => total + due.amount, 0) === financed, "instalments must add up to the total less the down payment"),
          ...dues.flatMap((due) => check(isIsoDate(due.dueDate), `instalment ${due.sequence} due date must be a YYYY-MM-DD date`)),
        ]),
  ];
};

export const cashCountProblems = ({ header }: CashCountDocument): string[] => {
  const amounts = [...requiredText("cash session", header.sessionId), ...wholePaisa("expected amount", header.expectedAmount), ...wholePaisa("counted amount", header.countedAmount), ...wholePaisa("difference", header.differenceAmount)];
  return amounts.length > 0
    ? amounts
    : check(header.differenceAmount === header.countedAmount - header.expectedAmount, "difference must equal counted minus expected");
};

export const cashMovementProblems = ({ header }: CashMovementDocument, context: PostingContext): string[] => [
  ...moreThanZero("amount", header.amount),
  ...requiredText("account", header.accountId),
  ...check(header.accountId !== context.accounts.cash, "the other account cannot be the cash account"),
];
