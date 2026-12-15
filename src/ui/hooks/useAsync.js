import { useCallback, useState } from "react";

const IDLE = { loading: false, error: "" };

export default function useAsync(task) {
  const [state, setState] = useState(IDLE);

  const run = useCallback(
    async (...args) => {
      setState({ loading: true, error: "" });
      try {
        const result = await task(...args);
        setState(IDLE);
        return result;
      } catch (error) {
        setState({ loading: false, error: error?.message ?? String(error) });
        return undefined;
      }
    },
    [task]
  );

  const setError = useCallback((error) => setState({ loading: false, error }), []);

  return { ...state, run, setError };
}
