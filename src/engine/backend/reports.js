import { ID, Permission, Role } from "appwrite";
import { appwriteConfig } from "./appwriteConfig";
import { databases } from "./appwriteClient";
import guarded from "./guarded";

const LIMITS = { area: 16, kind: 32, message: 1000, detail: 4000, context: 4000, at: 32, userAgent: 512 };

const clip = (value, limit) => String(value ?? "").slice(0, limit);

export const reportsEnabled = () => Boolean(appwriteConfig.databaseId && appwriteConfig.reportsCollectionId);

export const sendReport = (userId, report) =>
  guarded(() =>
    databases.createDocument(
      appwriteConfig.databaseId,
      appwriteConfig.reportsCollectionId,
      ID.unique(),
      {
        userId,
        area: clip(report.area, LIMITS.area),
        kind: clip(report.kind, LIMITS.kind),
        message: clip(report.message, LIMITS.message),
        detail: clip(report.detail, LIMITS.detail),
        context: clip(JSON.stringify(report.context ?? {}), LIMITS.context),
        at: clip(report.at, LIMITS.at),
        userAgent: clip(globalThis.navigator?.userAgent, LIMITS.userAgent),
        count: report.count,
      },
      [Permission.read(Role.user(userId))]
    )
  );
