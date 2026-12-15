import { ExecutionMethod } from "appwrite";
import { appwriteConfig, functions } from "./appwrite";

const MESSAGES = {
  forbidden: "You don't have access to do that.",
  sign_in_required: "Sign in first.",
  store_name_required: "Give the store a name.",
  staff_cannot_create_stores: "Staff accounts can't create stores.",
  store_not_found: "No store has that code.",
  username_taken: "That username is already taken in this store.",
  invalid_username: "Usernames are 2–32 lowercase letters, numbers, dots, dashes or underscores.",
  invalid_pin: "PINs are 4 to 6 digits.",
  invalid_email: "Type a valid email address.",
  invalid_preset_key: "Role names need at least two letters or numbers.",
  owner_preset_is_reserved: "The owner role can't be changed.",
  owner_is_protected: "The owner can't be changed.",
  cannot_grant_above_own_access: "You can't give more access than you have.",
  wrong_pin: "Wrong username or PIN.",
  account_locked: "This account is locked after too many wrong PINs. Ask a manager to unlock it.",
  account_disabled: "This account is turned off. Ask a manager.",
  unknown_device: "This device isn't registered. Request approval again.",
  device_pending: "This device is waiting for a manager to approve it.",
  device_revoked: "This device was removed. Request approval again.",
  too_many_pending_devices: "Too many devices are waiting for approval in this store.",
  server_error: "Something went wrong. Try again.",
};

export class GatewayError extends Error {
  constructor(code, status) {
    super(MESSAGES[code] ?? code);
    this.code = code;
    this.status = status;
  }
}

const parse = (body) => {
  try {
    return JSON.parse(body);
  } catch {
    return { ok: false, error: "server_error" };
  }
};

export const callGateway = async (action, input = {}) => {
  const execution = await functions.createExecution({
    functionId: appwriteConfig.gatewayFunctionId,
    body: JSON.stringify({ action, ...input }),
    async: false,
    method: ExecutionMethod.POST,
    headers: { "content-type": "application/json" },
  });
  const { ok, error, ...result } = parse(execution.responseBody);
  if (!ok) throw new GatewayError(error ?? "server_error", execution.responseStatusCode);
  return result;
};
