import { Query } from "node-appwrite";
import { fail } from "./failure.js";
import { effectiveCapabilities, OWNER_PRESET } from "./policy.js";

export const findMembership = async ({ teams }, storeId, userId) => {
  if (!storeId || !userId) return null;
  const { memberships } = await teams
    .listMemberships({ teamId: storeId, queries: [Query.equal("userId", userId), Query.limit(1)] })
    .catch(() => ({ memberships: [] }));
  return memberships[0] ?? null;
};

export const requireCapability = async (context, storeId, capability) => {
  const membership = await findMembership(context.server, storeId, context.actorId);
  if (!membership || (capability && !membership.roles.includes(capability))) fail("forbidden", 403);
  return membership.roles;
};

export const assertCanGrant = (actorCapabilities, capabilities) => {
  if (capabilities.some((capability) => !actorCapabilities.includes(capability))) fail("cannot_grant_above_own_access", 403);
};

export const assertCanManage = (actorCapabilities, member, memberCapabilities) => {
  if (member.preset === OWNER_PRESET) fail("owner_is_protected", 403);
  assertCanGrant(actorCapabilities, memberCapabilities);
};

export const memberCapabilities = async ({ rows }, member) => {
  const preset = await rows.find("role_presets", { storeId: member.storeId, key: member.preset });
  return effectiveCapabilities({
    presetPermissions: preset?.permissions ?? [],
    grants: member.grants,
    revokes: member.revokes,
  });
};

export const syncMembership = async (server, member) => {
  if (!member.membershipId || member.status !== "active") return;
  const roles = await memberCapabilities(server, member);
  await server.teams.updateMembership({ teamId: member.storeId, membershipId: member.membershipId, roles });
};
