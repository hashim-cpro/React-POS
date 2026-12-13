import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import useToast from "../../hooks/useToast";
import { runStoreAction } from "./storeActions";

export default function useStoreAction() {
  const dispatch = useDispatch();
  const showToast = useToast();

  return useCallback(
    async (action, input, { message, undo } = {}) => {
      try {
        const result = await dispatch(runStoreAction(action, input));
        if (message) showToast({ message, actions: undo ? [{ label: "Undo", shortcut: shortcuts.undo, onClick: undo }] : undefined });
        return result;
      } catch (error) {
        showToast({ tone: "error", message: error.message });
        return null;
      }
    },
    [dispatch, showToast]
  );
}
