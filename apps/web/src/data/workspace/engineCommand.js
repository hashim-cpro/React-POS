import { engine } from "../engine";
import { enqueueWrite } from "../writeQueue";

export const engineCommand = (persist) => (action) => (dispatch, getState) => {
  const before = getState();
  const result = dispatch(action);
  const after = getState();
  enqueueWrite(() => persist(engine, before, after), action.type);
  return result;
};
