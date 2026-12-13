import { ID } from "appwrite";
import { account } from "../../services/appwrite";
import { callGateway } from "../../services/gateway";
import { loadDevice, saveDevice } from "./deviceStorage";

const toUser = ({ $id, name, email, labels = [], prefs }) => ({ id: $id, name, email, staff: labels.includes("staff"), prefs });

export const fetchCurrentUser = async () => {
  try {
    return toUser(await account.get());
  } catch {
    return null;
  }
};

export const signInWithPassword = async ({ email, password }) => {
  await account.createEmailPasswordSession({ email, password });
  return toUser(await account.get());
};

export const registerAccount = async ({ name, email, password }) => {
  await account.create({ userId: ID.unique(), email, password, name });
  const token = await account.createEmailToken({ userId: ID.unique(), email, phrase: true });
  return token.$id;
};

export const verifyEmailCode = async ({ tokenId, secret }) => {
  await account.createSession({ tokenId, secret });
  return toUser(await account.get());
};

export const signInWithPin = async ({ username, pin }) => {
  const device = loadDevice();
  const { tokenId, userId, secret, storeId } = await callGateway("staffLogin", { deviceId: device?.deviceId, deviceSecret: device?.secret, username, pin });
  await account.createSession({ tokenId: tokenId ?? userId, secret });
  return { ...toUser(await account.get()), storeId };
};

export const requestDeviceApproval = async ({ storeCode, name, username }) => {
  const device = await callGateway("requestDevice", { storeCode, name, username });
  saveDevice({ ...device, name, username });
  return device;
};

export const signOut = () => account.deleteSession({ sessionId: "current" });

export const requestPasswordRecovery = (email) => account.createRecovery({ email, url: `${window.location.origin}/password-recovery` });

export const completePasswordRecovery = ({ userId, secret, password }) => account.updateRecovery({ userId, secret, password });
