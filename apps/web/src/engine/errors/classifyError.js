import EngineError from "./EngineError";

const kindForStatus = (status) => {
  if (status === 401) return "auth";
  if (status === 403) return "permission";
  if (status === 404) return "config";
  if (status === 413) return "tooLarge";
  if (status === 429) return "rateLimited";
  if (status >= 500) return "server";
  if (status >= 400) return "rejected";
  return undefined;
};

const kindForName = (error) => {
  if (error?.name === "QuotaExceededError") return "storage";
  if (error instanceof SyntaxError) return "corrupt";
  if (error instanceof TypeError || error?.code === 0) return "network";
  return "unknown";
};

const browserOnline = () => globalThis.navigator?.onLine ?? true;

export default function classifyError(error, { online = browserOnline() } = {}) {
  if (error instanceof EngineError) return error;
  const status = typeof error?.code === "number" && error.code > 0 ? error.code : undefined;
  const kind = (!online && "offline") || kindForStatus(status) || kindForName(error);
  return new EngineError(kind, { cause: error, status });
}

export const describeError = (error) => {
  const engineError = classifyError(error);
  return {
    kind: engineError.kind,
    message: engineError.message,
    detail: engineError.cause?.message ?? "",
    retryable: engineError.retryable,
  };
};
