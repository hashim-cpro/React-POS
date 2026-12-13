import { ID } from "node-appwrite";
import { recordAudit } from "../audit.js";
import { fail } from "../failure.js";
import { CAPABILITIES, DEFAULT_PRESETS, OWNER_PRESET, serverPermissions } from "../policy.js";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;

const randomCode = () =>
  Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]).join("");

const uniqueCode = async (rows) => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = randomCode();
    if (!(await rows.find("stores", { code }))) return code;
  }
  return fail("store_code_unavailable", 503);
};

const storeOwner = async ({ users }, actorId) => {
  const user = await users.get({ userId: actorId });
  if (!user.email || user.labels.includes("staff")) fail("staff_cannot_create_stores", 403);
  return user;
};

export const createStore = async ({ server, actorId }, { name, currency = "" }) => {
  const storeName = String(name ?? "").trim();
  if (!storeName) fail("store_name_required");
  const owner = await storeOwner(server, actorId);
  const code = await uniqueCode(server.rows);
  const team = await server.teams.create({ teamId: ID.unique(), name: storeName });
  const storeId = team.$id;
  const readable = serverPermissions(storeId);
  const membership = await server.teams.createMembership({ teamId: storeId, roles: CAPABILITIES, userId: actorId });
  await server.rows.create("stores", { name: storeName, code, ownerId: actorId, currency }, [
    ...readable,
    `update("team:${storeId}/store_manage")`,
  ], storeId);
  await Promise.all(DEFAULT_PRESETS.map((preset) => server.rows.create("role_presets", { storeId, ...preset }, readable)));
  await server.rows.create(
    "members",
    {
      storeId,
      userId: actorId,
      membershipId: membership.$id,
      name: owner.name || owner.email,
      email: owner.email,
      kind: "owner",
      preset: OWNER_PRESET,
      status: "active",
    },
    readable
  );
  await recordAudit(server, { storeId, actorId, action: "action", tableId: "stores", rowId: storeId, data: { action: "createStore", name: storeName } });
  return { storeId, code };
};
