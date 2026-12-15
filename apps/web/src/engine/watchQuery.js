import { engine } from "./database";
import { reporter } from "./reporting/reporter";

export const watchQuery = (read, tables, onResult) => {
  let version = 0;
  const load = () => {
    const current = ++version;
    read(engine).then(
      (result) => current === version && onResult(result),
      (error) => reporter.captureError(error, { area: "load", context: { tables: tables.join(", ") } })
    );
  };
  load();
  const unsubscribe = engine.subscribe(tables, load);
  return () => {
    version = -1;
    unsubscribe();
  };
};
