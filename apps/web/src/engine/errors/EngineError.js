import { ERROR_KINDS } from "./errorKinds";

export default class EngineError extends Error {
  constructor(kind, { cause, status, message = ERROR_KINDS[kind].message } = {}) {
    super(message, { cause });
    this.name = "EngineError";
    this.kind = kind;
    this.status = status;
    this.retryable = ERROR_KINDS[kind].retryable;
  }
}
