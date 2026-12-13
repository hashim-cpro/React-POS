import { Query } from "appwrite";
import { teams } from "../../services/appwrite";
import { getRow } from "../../services/rows";
import { toStore } from "./storesSlice";

export const listMyStores = async () => {
  const { teams: list } = await teams.list();
  const rows = await Promise.all(list.map((team) => getRow("stores", team.$id).catch(() => null)));
  return rows.filter(Boolean).map(toStore);
};

export const fetchRoles = async (storeId, userId) => {
  const { memberships } = await teams.listMemberships({ teamId: storeId, queries: [Query.equal("userId", userId), Query.limit(1)] });
  return memberships[0]?.roles ?? [];
};
