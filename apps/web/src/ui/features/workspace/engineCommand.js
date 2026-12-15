import { runCommand } from "../../../engine";

export const engineCommand = (persist) => (action) => (dispatch, getState) => {
  const before = getState();
  const result = dispatch(action);
  const after = getState();
  runCommand((engine) => persist(engine, before, after), action.type);
  return result;
};
