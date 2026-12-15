import { Functions, type Client } from "appwrite";
import type { Engine } from "@orderup/sync";
import type { SignedInUser } from "../session/user.ts";
import { REGISTER_DEVICE_FUNCTION_ID } from "./appwrite.ts";

const DEVICE_NAME = "Phone";

const ensureStaff = async (engine: Engine, user: SignedInUser): Promise<void> => {
  if (await engine.get("staff", user.id)) return;
  await engine.insert("staff", { id: user.id, userId: user.id, name: user.name || user.email, role: "owner" });
};

const registerDevice = (client: Client, deviceId: string) =>
  new Functions(client).createExecution({ functionId: REGISTER_DEVICE_FUNCTION_ID, body: JSON.stringify({ deviceId, name: DEVICE_NAME }) });

export const startSession = async (engine: Engine, client: Client, user: SignedInUser, deviceId: string): Promise<void> => {
  await ensureStaff(engine, user);
  await registerDevice(client, deviceId).catch((error: unknown) => console.warn("Device registration will be retried at next sign-in", error));
  await engine.syncNow();
};
