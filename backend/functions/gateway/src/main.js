import { decideDevice, registerDevice, requestDevice } from "./actions/devices.js";
import { addStaff, inviteMember, removeMember, savePreset, unlockMember, updateMember } from "./actions/members.js";
import { recordPayment, reversePayment } from "./actions/payments.js";
import { staffLogin } from "./actions/staffLogin.js";
import { createStore } from "./actions/stores.js";
import { handleRowEvent } from "./events.js";
import { Failure } from "./failure.js";
import { createServer } from "./server.js";

const SIGNED_IN_ACTIONS = {
  createStore,
  addStaff,
  inviteMember,
  updateMember,
  unlockMember,
  removeMember,
  savePreset,
  registerDevice,
  decideDevice,
  recordPayment,
  reversePayment,
};

const GUEST_ACTIONS = { requestDevice, staffLogin };

const runAction = async (context, { action, ...input }) => {
  if (GUEST_ACTIONS[action]) return GUEST_ACTIONS[action](context, input);
  if (!SIGNED_IN_ACTIONS[action]) throw new Failure("unknown_action", 404);
  if (!context.actorId) throw new Failure("sign_in_required", 401);
  return SIGNED_IN_ACTIONS[action](context, input);
};

export default async ({ req, res, log, error }) => {
  const server = createServer(req);
  const actorId = req.headers["x-appwrite-user-id"] || null;
  try {
    if (req.headers["x-appwrite-trigger"] === "event") {
      log(`${req.headers["x-appwrite-event"]} actor=${actorId ?? "none"}`);
      return res.json(await handleRowEvent(server, { event: req.headers["x-appwrite-event"], row: req.bodyJson, actorId }));
    }
    return res.json({ ok: true, ...(await runAction({ server, actorId }, req.bodyJson ?? {})) });
  } catch (cause) {
    if (cause instanceof Failure) return res.json({ ok: false, error: cause.code }, cause.status);
    if (cause?.type && cause.code >= 400 && cause.code < 500) return res.json({ ok: false, error: cause.type }, cause.code);
    error(cause?.stack ?? String(cause));
    return res.json({ ok: false, error: "server_error" }, 500);
  }
};
