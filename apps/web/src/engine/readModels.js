import { reporter } from "./reporting/reporter";
import { writesSettled } from "./writeQueue";

const models = [];

export const defineReadModel = (model) => {
  models.push(model);
  return model;
};

export const connectReadModels = (engine, store) => {
  const connect = (model) => {
    let scheduled = false;
    let latest = 0;
    const refresh = () => {
      if (scheduled) return;
      scheduled = true;
      writesSettled().then(() => {
        scheduled = false;
        const run = ++latest;
        return model.load(engine, store.getState()).then(
          (payload) => run === latest && store.dispatch(model.loaded(payload)),
          (error) => reporter.captureError(error, { area: "load", context: { model: model.name } })
        );
      });
    };
    refresh();
    return engine.subscribe(model.tables, refresh);
  };
  const unsubscribers = models.map(connect);
  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
};
