import { useCallback, useState } from "react";
import { useSelector } from "react-redux";
import { selectFocusPreferences } from "../features/settings/keymapSlice";
import { ToastContext } from "../hooks/useToast";
import Toast from "./Toast";

const SECOND = 1000;

export default function ToastProvider({ children }) {
  const { undoSeconds } = useSelector(selectFocusPreferences);
  const [toast, setToast] = useState(null);
  const show = useCallback((next) => setToast({ id: Date.now(), ...next }), []);
  const dismiss = useCallback(() => setToast(null), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && <Toast key={toast.id} duration={undoSeconds * SECOND} {...toast} onDismiss={dismiss} />}
    </ToastContext.Provider>
  );
}
