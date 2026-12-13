import { recordAudit } from "../audit.js";
import { fail } from "../failure.js";
import { secretMatches } from "../secrets.js";
import { verifiedDevice } from "./devices.js";

const MAX_FAILED_PINS = 5;
const TOKEN_SECONDS = 60;

const recordFailedPin = async (server, member) => {
  const failedPins = (member.failedPins ?? 0) + 1;
  const locked = failedPins >= MAX_FAILED_PINS;
  await server.rows.update("members", member.$id, { failedPins, ...(locked ? { lockedAt: new Date().toISOString() } : {}) });
  if (locked) {
    await recordAudit(server, { storeId: member.storeId, actorId: member.userId, action: "action", tableId: "members", rowId: member.$id, data: { action: "lockedAfterFailedPins" } });
  }
  return fail(locked ? "account_locked" : "wrong_pin", 401);
};

export const staffLogin = async ({ server }, { deviceId, deviceSecret, username, pin }) => {
  const device = await verifiedDevice(server, deviceId, deviceSecret);
  const member = await server.rows.find("members", { storeId: device.storeId, username: String(username ?? "").trim().toLowerCase() });
  if (!member || member.kind !== "staff") fail("wrong_pin", 401);
  if (member.status !== "active") fail("account_disabled", 403);
  if (member.lockedAt) fail("account_locked", 403);
  const stored = await server.rows.find("secrets", { kind: "pin", refId: member.$id });
  if (!secretMatches(String(pin ?? ""), stored?.hash)) return recordFailedPin(server, member);
  const now = new Date().toISOString();
  await Promise.all([
    member.failedPins ? server.rows.update("members", member.$id, { failedPins: 0 }) : null,
    server.rows.update("devices", device.$id, { lastSeenAt: now }),
  ]);
  const token = await server.users.createToken({ userId: member.userId, expire: TOKEN_SECONDS });
  return { userId: member.userId, secret: token.secret, storeId: device.storeId };
};
