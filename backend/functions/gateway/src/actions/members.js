import { ID } from "node-appwrite";
import { assertCanGrant, assertCanManage, memberCapabilities, requireCapability, syncMembership } from "../access.js";
import { recordAudit } from "../audit.js";
import { fail, required } from "../failure.js";
import { CAPABILITIES, effectiveCapabilities, OWNER_PRESET, serverPermissions } from "../policy.js";
import { hashSecret, randomSecret } from "../secrets.js";

const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{1,31}$/;
const PIN_PATTERN = /^\d{4,6}$/;

const validUsername = (username) => {
  const normalized = String(username ?? "").trim().toLowerCase();
  return USERNAME_PATTERN.test(normalized) ? normalized : fail("invalid_username");
};

const validPin = (pin) => (PIN_PATTERN.test(String(pin ?? "")) ? String(pin) : fail("invalid_pin"));

const validCapabilities = (list = []) => list.filter((capability) => CAPABILITIES.includes(capability));

const presetFor = async ({ rows }, storeId, key) => {
  if (key === OWNER_PRESET) fail("owner_preset_is_reserved", 403);
  return required(await rows.find("role_presets", { storeId, key }), "preset_not_found");
};

const audit = (server, actorId, member, action) =>
  recordAudit(server, { storeId: member.storeId, actorId, action: "action", tableId: "members", rowId: member.$id, data: { action, memberId: member.$id, name: member.name } });

const savePin = async ({ rows }, member, pin) => {
  const existing = await rows.find("secrets", { kind: "pin", refId: member.$id });
  const hash = hashSecret(pin);
  return existing ? rows.update("secrets", existing.$id, { hash }) : rows.create("secrets", { storeId: member.storeId, kind: "pin", refId: member.$id, hash });
};

const joinStore = async (server, member) => {
  const roles = await memberCapabilities(server, member);
  const membership = await server.teams.createMembership({ teamId: member.storeId, roles, userId: member.userId });
  return server.rows.update("members", member.$id, { membershipId: membership.$id, status: "active" });
};

const leaveStore = async (server, member) => {
  if (member.membershipId) await server.teams.deleteMembership({ teamId: member.storeId, membershipId: member.membershipId }).catch(() => null);
  return server.rows.update("members", member.$id, { membershipId: null, status: "disabled" });
};

const managedMember = async (context, storeId, memberId) => {
  const actorCapabilities = await requireCapability(context, storeId, "members_manage");
  const member = required(await context.server.rows.get("members", memberId), "member_not_found");
  if (member.storeId !== storeId) fail("member_not_found", 404);
  assertCanManage(actorCapabilities, member, await memberCapabilities(context.server, member));
  return { actorCapabilities, member };
};

export const addStaff = async (context, { storeId, name, username, pin, preset }) => {
  const { server, actorId } = context;
  const actorCapabilities = await requireCapability(context, storeId, "members_manage");
  const presetRow = await presetFor(server, storeId, preset);
  assertCanGrant(actorCapabilities, presetRow.permissions);
  const login = validUsername(username);
  const staffPin = validPin(pin);
  if (await server.rows.find("members", { storeId, username: login })) fail("username_taken", 409);
  const user = await server.users.create({ userId: ID.unique(), password: randomSecret(), name: String(name ?? login).trim() || login });
  await server.users.updateLabels({ userId: user.$id, labels: ["staff"] });
  const member = await server.rows.create(
    "members",
    { storeId, userId: user.$id, name: user.name, username: login, kind: "staff", preset: presetRow.key, status: "disabled" },
    serverPermissions(storeId)
  );
  await savePin(server, member, staffPin);
  const joined = await joinStore(server, member);
  await audit(server, actorId, joined, "addStaff");
  return { memberId: joined.$id };
};

export const inviteMember = async (context, { storeId, email, name, preset }) => {
  const { server, actorId } = context;
  const actorCapabilities = await requireCapability(context, storeId, "members_manage");
  const presetRow = await presetFor(server, storeId, preset);
  assertCanGrant(actorCapabilities, presetRow.permissions);
  const address = String(email ?? "").trim().toLowerCase();
  if (!address.includes("@")) fail("invalid_email");
  const membership = await server.teams.createMembership({ teamId: storeId, roles: presetRow.permissions, email: address, name });
  const member = await server.rows.create(
    "members",
    { storeId, userId: membership.userId, membershipId: membership.$id, name: name || address, email: address, kind: "email", preset: presetRow.key, status: "active" },
    serverPermissions(storeId)
  );
  await audit(server, actorId, member, "inviteMember");
  return { memberId: member.$id };
};

export const updateMember = async (context, { storeId, memberId, name, preset, grants, revokes, status, pin }) => {
  const { server, actorId } = context;
  const { actorCapabilities, member } = await managedMember(context, storeId, memberId);
  const presetRow = preset ? await presetFor(server, storeId, preset) : await server.rows.find("role_presets", { storeId, key: member.preset });
  const changes = {
    ...(name ? { name: String(name).trim() } : {}),
    ...(preset ? { preset: presetRow.key } : {}),
    ...(grants ? { grants: validCapabilities(grants) } : {}),
    ...(revokes ? { revokes: validCapabilities(revokes) } : {}),
  };
  const next = { ...member, ...changes };
  assertCanGrant(actorCapabilities, effectiveCapabilities({ presetPermissions: presetRow?.permissions ?? [], grants: next.grants, revokes: next.revokes }));
  if (pin) {
    if (member.kind !== "staff") fail("pin_is_for_staff_only");
    await savePin(server, member, validPin(pin));
  }
  let updated = await server.rows.update("members", member.$id, changes);
  await syncMembership(server, updated);
  if (status === "disabled" && member.status === "active") updated = await leaveStore(server, updated);
  if (status === "active" && member.status === "disabled") updated = await joinStore(server, updated);
  if (member.kind === "staff" && status) await server.users.updateStatus({ userId: member.userId, status: status === "active" });
  await audit(server, actorId, updated, "updateMember");
  return { memberId: updated.$id };
};

export const unlockMember = async (context, { storeId, memberId }) => {
  const { member } = await managedMember(context, storeId, memberId);
  await context.server.rows.update("members", member.$id, { failedPins: 0, lockedAt: null });
  await audit(context.server, context.actorId, member, "unlockMember");
  return { memberId };
};

export const removeMember = async (context, { storeId, memberId }) => {
  const { server, actorId } = context;
  const { member } = await managedMember(context, storeId, memberId);
  await leaveStore(server, member);
  await server.rows.remove("members", member.$id);
  if (member.kind === "staff") {
    const pin = await server.rows.find("secrets", { kind: "pin", refId: member.$id });
    if (pin) await server.rows.remove("secrets", pin.$id);
    await server.users.delete({ userId: member.userId });
  }
  await audit(server, actorId, member, "removeMember");
  return { memberId };
};

export const savePreset = async (context, { storeId, key, name, permissions }) => {
  const { server, actorId } = context;
  const actorCapabilities = await requireCapability(context, storeId, "members_manage");
  const presetKey = String(key ?? "").trim().toLowerCase();
  if (!/^[a-z0-9_]{2,32}$/.test(presetKey)) fail("invalid_preset_key");
  if (presetKey === OWNER_PRESET) fail("owner_preset_is_reserved", 403);
  const capabilities = validCapabilities(permissions);
  assertCanGrant(actorCapabilities, capabilities);
  const existing = await server.rows.find("role_presets", { storeId, key: presetKey });
  if (existing) assertCanGrant(actorCapabilities, existing.permissions);
  const data = { name: String(name ?? presetKey).trim() || presetKey, permissions: capabilities };
  const preset = existing
    ? await server.rows.update("role_presets", existing.$id, data)
    : await server.rows.create("role_presets", { storeId, key: presetKey, rank: 10, ...data }, serverPermissions(storeId));
  const members = await server.rows.list("members", { storeId, preset: presetKey });
  await Promise.all(members.map((member) => syncMembership(server, member)));
  await recordAudit(server, { storeId, actorId, action: "action", tableId: "role_presets", rowId: preset.$id, data: { action: "savePreset", ...data } });
  return { presetId: preset.$id };
};
