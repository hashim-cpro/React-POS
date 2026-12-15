import { reporter } from "./reporting/reporter";
import { functions, appwriteConfig } from "./backend/appwrite";
import { runCommand } from "./commands";
import { deviceId } from "./device";

const DEVICE_NAME = navigator.userAgentData?.platform ? `${navigator.userAgentData.platform} browser` : "Browser";

const ensureStaff = async (engine, user) => {
  if (await engine.get("staff", user.id)) return;
  await engine.insert("staff", { id: user.id, userId: user.id, name: user.name || user.email, role: "owner" });
};

const registerDevice = () =>
  functions.createExecution({
    functionId: appwriteConfig.registerDeviceFunctionId,
    body: JSON.stringify({ deviceId: deviceId(), name: DEVICE_NAME }),
  });

export const sessionStarted = (user) => () =>
  runCommand(async (engine) => {
    await ensureStaff(engine, user);
    await registerDevice().catch((error) => reporter.captureError(error, { area: "device", context: { retry: "next sign-in" } }));
    await engine.syncNow();
  });
