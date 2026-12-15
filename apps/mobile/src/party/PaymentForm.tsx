import { useState } from "react";
import type { Payment } from "@orderup/domain";
import { recordPayment } from "@orderup/books";
import { useEngine } from "@orderup/sync/react";
import { StyleSheet, View } from "react-native";
import { AppText } from "../components/AppText.tsx";
import { Button } from "../components/Button.tsx";
import { Card } from "../components/Card.tsx";
import { SegmentedControl } from "../components/SegmentedControl.tsx";
import { TextField } from "../components/TextField.tsx";
import { todayIso } from "../lib/dates.ts";
import { DIRECTION_LABELS, directionFor, paymentAmountOf } from "../lib/payment.ts";
import { problemText } from "../lib/problems.ts";
import { useSession } from "../session/useSession.ts";
import { space } from "../theme/tokens.ts";
import { usePaymentMethods } from "./usePaymentMethods.ts";

interface PaymentFormProps {
  partyId: string;
  balance: number;
  onDone: () => void;
}

const DIRECTIONS = (Object.keys(DIRECTION_LABELS) as Payment["direction"][]).map((value) => ({ value, label: DIRECTION_LABELS[value] }));

export const PaymentForm = ({ partyId, balance, onDone }: PaymentFormProps) => {
  const engine = useEngine();
  const { deviceId, user } = useSession();
  const methods = usePaymentMethods();
  const [direction, setDirection] = useState(directionFor(balance));
  const [amountText, setAmountText] = useState("");
  const [chosenMethod, setChosenMethod] = useState<string | null>(null);
  const [reference, setReference] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const methodId = chosenMethod ?? methods.data?.[0]?.value ?? null;

  const save = async () => {
    const amount = paymentAmountOf(amountText);
    if (!amount.ok) return setProblem(amount.problem);
    if (!methodId) return setProblem("Choose how the money moved");
    setSaving(true);
    try {
      await recordPayment(engine, {
        direction,
        partyId,
        methodId,
        amount: amount.amount,
        date: todayIso(),
        deviceId,
        ...(reference.trim() ? { reference: reference.trim() } : {}),
        ...(user ? { postedBy: user.id } : {}),
      });
      onDone();
    } catch (error) {
      setProblem(problemText(error));
      setSaving(false);
    }
  };

  return (
    <Card style={styles.card}>
      <SegmentedControl options={DIRECTIONS} value={direction} onChange={setDirection} />
      <TextField label="Amount (Rs)" value={amountText} onChangeText={setAmountText} keyboardType="decimal-pad" placeholder="0.00" autoFocus />
      <SegmentedControl options={methods.data ?? []} value={methodId} onChange={setChosenMethod} />
      <TextField label="Reference (optional)" value={reference} onChangeText={setReference} placeholder="Cheque or transaction number" />
      {problem ? <AppText tone="danger">{problem}</AppText> : null}
      <AppText variant="caption" tone="muted">
        Applied to the oldest unpaid bills first; anything extra is kept on account.
      </AppText>
      <View style={styles.actions}>
        <Button label="Cancel" onPress={onDone} />
        <Button label={saving ? "Saving…" : "Save payment"} variant="primary" onPress={() => void save()} disabled={saving} />
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { marginHorizontal: space.lg, marginTop: space.lg },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: space.sm },
});
