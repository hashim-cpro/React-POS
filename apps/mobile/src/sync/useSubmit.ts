import { useState } from "react";
import { problemText } from "../lib/problems.ts";

export const useSubmit = (action: () => Promise<void>) => {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await action();
    } catch (error) {
      setProblem(problemText(error));
    } finally {
      setBusy(false);
    }
  };

  return { busy, problem, submit: () => void submit() };
};
