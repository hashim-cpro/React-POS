import { formatBalance, SIDE_LABELS, sideOf, type BalanceSide } from "../lib/balance.ts";
import type { Tone } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";

interface BalanceFigureProps {
  balance: number;
  large?: boolean;
}

const SIDE_TONES: Record<BalanceSide, Tone> = { owedToUs: "success", weOwe: "danger", settled: "muted" };

export const BalanceFigure = ({ balance, large = false }: BalanceFigureProps) => {
  const side = sideOf(balance);
  return (
    <>
      <AppText variant={large ? "figure" : "title3"} tone={SIDE_TONES[side]}>
        {formatBalance(balance)}
      </AppText>
      <AppText variant="caption" tone="muted">
        {SIDE_LABELS[side]}
      </AppText>
    </>
  );
};
