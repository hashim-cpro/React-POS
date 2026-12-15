import { callGateway } from "../../services/gateway";
import { loadStores } from "./storeSession";

export const runStoreAction = (action, input) => (_, getState) => callGateway(action, { storeId: getState().stores.currentId, ...input });

export const createStore = (input) => async (dispatch) => {
  const { storeId } = await callGateway("createStore", input);
  await dispatch(loadStores(storeId));
  return storeId;
};
