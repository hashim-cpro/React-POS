import { requireCapability } from "../access.js";
import { recordAudit } from "../audit.js";
import { fail, required } from "../failure.js";
import { serverPermissions } from "../policy.js";
import { hashSecret, randomSecret, secretMatches } from "../secrets.js";

const MAX_PENDING_DEVICES = 20;

const deviceName = (name) => String(name ?? "").trim().slice(0, 64) || "Unnamed device";

const createDevice = async ({ rows }, storeId, data) => {
  const secret = randomSecret();
  const device = await rows.create("devices", { storeId, ...data }, serverPermissions(storeId, "devices_manage"));
  await rows.create("secrets", { storeId, kind: "device", refId: device.$id, hash: hashSecret(secret) });
  return { deviceId: device.$id, secret };
};

export const registerDevice = async (context, { storeId, name }) => {
  await requireCapability(context, storeId, "devices_manage");
  const store = required(await context.server.rows.get("stores", storeId), "store_not_found");
  const device = await createDevice(context.server, storeId, {
    name: deviceName(name),
    status: "approved",
    decidedBy: context.actorId,
    decidedAt: new Date().toISOString(),
  });
  await recordAudit(context.server, { storeId, actorId: context.actorId, action: "action", tableId: "devices", rowId: device.deviceId, data: { action: "registerDevice" } });
  return { ...device, storeId, storeName: store.name, storeCode: store.code };
};

export const requestDevice = async ({ server }, { storeCode, name, username }) => {
  const store = required(await server.rows.find("stores", { code: String(storeCode ?? "").trim().toUpperCase() }), "store_not_found");
  const pending = await server.rows.list("devices", { storeId: store.$id, status: "pending" });
  if (pending.length >= MAX_PENDING_DEVICES) fail("too_many_pending_devices", 429);
  const device = await createDevice(server, store.$id, {
    name: deviceName(name),
    status: "pending",
    requestedBy: String(username ?? "").trim().toLowerCase().slice(0, 32) || null,
  });
  return { ...device, storeId: store.$id, storeName: store.name, storeCode: store.code };
};

export const decideDevice = async (context, { storeId, deviceId, approve }) => {
  await requireCapability(context, storeId, "devices_manage");
  const device = required(await context.server.rows.get("devices", deviceId), "device_not_found");
  if (device.storeId !== storeId) fail("device_not_found", 404);
  const status = approve ? "approved" : "revoked";
  await context.server.rows.update("devices", deviceId, { status, decidedBy: context.actorId, decidedAt: new Date().toISOString() });
  await recordAudit(context.server, { storeId, actorId: context.actorId, action: "action", tableId: "devices", rowId: deviceId, data: { action: "decideDevice", status } });
  return { deviceId, status };
};

export const verifiedDevice = async ({ rows }, deviceId, secret) => {
  const device = await rows.get("devices", String(deviceId ?? ""));
  const stored = device && (await rows.find("secrets", { kind: "device", refId: device.$id }));
  if (!device || !stored || !secretMatches(secret, stored.hash)) fail("unknown_device", 401);
  if (device.status === "pending") fail("device_pending", 403);
  if (device.status !== "approved") fail("device_revoked", 403);
  return device;
};
