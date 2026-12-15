import { Query } from "node-appwrite";
import { type FunctionContext, databaseId, isConflict, tablesFor, userIdOf } from "../shared/runtime.ts";
import { nextDevicePrefix, parseDeviceRequest, seriesFor } from "./registration.ts";

const MAX_ATTEMPTS = 5;

export default async ({ req, res, error }: FunctionContext) => {
  const request = parseDeviceRequest(req.bodyJson);
  if (!request || !userIdOf(req)) return res.json({ error: "A signed-in user and a valid device are required" }, 400);
  const tables = tablesFor(req);
  const database = databaseId();
  const now = new Date().toISOString();
  try {
    const existing = await tables.listRows({ databaseId: database, tableId: "devices", queries: [Query.equal("$id", request.deviceId)] });
    if (existing.rows[0]) return res.json({ device: existing.rows[0] });
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      const taken = await tables.listRows({ databaseId: database, tableId: "devices", queries: [Query.select(["numberPrefix"]), Query.limit(500)] });
      const numberPrefix = nextDevicePrefix(taken.rows.map((row) => String(row["numberPrefix"])));
      try {
        const device = await tables.createRow({
          databaseId: database,
          tableId: "devices",
          rowId: request.deviceId,
          data: { name: request.name, branchId: request.branchId, numberPrefix, createdAt: now, updatedAt: now, createdBy: userIdOf(req) ?? null },
        });
        await Promise.all(
          seriesFor(request.deviceId, numberPrefix).map(({ id, ...series }) =>
            tables.createRow({ databaseId: database, tableId: "number_series", rowId: id, data: { ...series, createdAt: now, updatedAt: now } }),
          ),
        );
        return res.json({ device });
      } catch (problem) {
        if (!isConflict(problem)) throw problem;
      }
    }
    return res.json({ error: "Could not allocate a device prefix" }, 409);
  } catch (problem) {
    error(String(problem));
    return res.json({ error: "Device registration failed" }, 500);
  }
};
