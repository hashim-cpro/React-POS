import { useCallback, useState } from "react";

const CLOSED = { isOpen: false, record: null };

export default function useModal() {
  const [state, setState] = useState(CLOSED);
  const open = useCallback((record = null) => setState({ isOpen: true, record }), []);
  const close = useCallback(() => setState(CLOSED), []);
  return { ...state, open, close };
}
