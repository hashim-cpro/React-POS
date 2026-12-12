import { useCallback, useState } from "react";
import { ToastContext } from "../hooks/useToast";
import Toast from "./Toast";

const DEFAULT_DURATION = 10000;

export default function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = useCallback((next) => setToast({ id: Date.now(), duration: DEFAULT_DURATION, ...next }), []);
  const dismiss = useCallback(() => setToast(null), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && <Toast key={toast.id} {...toast} onDismiss={dismiss} />}
    </ToastContext.Provider>
  );
}
