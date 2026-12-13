import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { saveDraft } from "./draftStorage";
import { emptyDraft } from "./purchaseBill";
import { draftChanged, draftReplaced, selectDraft } from "./purchasesSlice";

export default function usePurchaseDraft() {
  const dispatch = useDispatch();
  const stored = useSelector(selectDraft);
  const draft = stored ?? emptyDraft();

  useEffect(() => saveDraft(stored), [stored]);

  const change = useCallback((patch) => dispatch(draftChanged(patch)), [dispatch]);
  const replace = useCallback((next) => dispatch(draftReplaced(next)), [dispatch]);

  const changeLine = (id, patch) => change({ lines: draft.lines.map((line) => (line.id === id ? { ...line, ...patch } : line)) });

  return { draft, change, replace, changeLine };
}
