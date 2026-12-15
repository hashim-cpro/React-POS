export class SyncValidationError extends Error {
  constructor(subject, problems) {
    super(`Couldn't save this ${subject}: ${problems.join("; ")}.`);
    this.name = "SyncValidationError";
    this.problems = problems;
  }
}

export class SyncGuardError extends Error {
  constructor(message) {
    super(message);
    this.name = "SyncGuardError";
  }
}

export class SyncStorageError extends Error {
  constructor(cause) {
    super("This device has no room left to keep unsaved changes. Free up browser storage, then try again.");
    this.name = "SyncStorageError";
    this.cause = cause;
  }
}

export const FAILURE = {
  offline: "offline",
  transient: "transient",
  auth: "auth",
  forbidden: "forbidden",
  conflict: "conflict",
  notFound: "notFound",
  invalid: "invalid",
  bug: "bug",
};

export const RETRYABLE_FAILURES = [FAILURE.offline, FAILURE.transient];

const MESSAGES = {
  offline: "You're offline. The change is kept on this device and will be sent when you're back online.",
  transient: "The server didn't respond properly. Retrying automatically.",
  auth: "Your session has ended. Sign in again to keep saving.",
  forbidden: "You don't have permission to make this change.",
  conflict: "This record already exists on the server with different details.",
  notFound: "This record was deleted on another device, so the change couldn't be applied.",
  invalid: "The server rejected this change because its data isn't valid.",
  bug: "Something unexpected went wrong while saving.",
};

const NETWORK_PATTERN = /failed to fetch|network|load failed|timed? ?out|aborted|connection/i;

export const statusOf = (error) => [error?.code, error?.status, error?.response?.code].map(Number).find((value) => Number.isInteger(value) && value > 0) ?? 0;

const kindOf = (error, status) => {
  if (error instanceof SyncValidationError) return FAILURE.invalid;
  if (error instanceof SyncGuardError || error instanceof SyncStorageError) return FAILURE.bug;
  if (!status) return NETWORK_PATTERN.test(String(error?.message ?? error)) ? FAILURE.offline : FAILURE.bug;
  if (status === 401) return FAILURE.auth;
  if (status === 403) return FAILURE.forbidden;
  if (status === 404) return FAILURE.notFound;
  if (status === 409) return FAILURE.conflict;
  if ([408, 425, 429].includes(status) || status >= 500) return FAILURE.transient;
  return FAILURE.invalid;
};

const detailOf = (error, kind) => {
  if ([FAILURE.invalid, FAILURE.bug].includes(kind) && error?.message) return error.message;
  return null;
};

export const classifyError = (error) => {
  const status = statusOf(error);
  const kind = kindOf(error, status);
  return { kind, status, message: MESSAGES[kind], detail: detailOf(error, kind), retryable: RETRYABLE_FAILURES.includes(kind) };
};

export const failureMessage = (kind) => MESSAGES[kind];
