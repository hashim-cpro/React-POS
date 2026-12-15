import { reporter } from "./reporter";

const USER_INPUT_ACTIONS = ["auth/signIn/rejected", "auth/verifySignUp/rejected"];

const isUnexpectedRejection = (action) =>
  action?.meta?.requestStatus === "rejected" && !action.meta.condition && !USER_INPUT_ACTIONS.includes(action.type);

export default function reportingMiddleware(store) {
  return (next) => (action) => {
    const result = next(action);
    reporter.setUser(store.getState().auth?.user?.id ?? null);
    if (isUnexpectedRejection(action)) {
      const error = Object.assign(new Error(action.error?.message ?? "Request failed"), { stack: action.error?.stack });
      reporter.captureError(error, { area: "action", context: { action: action.type } });
    }
    return result;
  };
}
