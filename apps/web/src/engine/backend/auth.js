import { ID } from "appwrite";
import { account, connectToHub, isConnected } from "./appwrite";

const toUser = ({ $id, name, email }) => ({ id: $id, name, email });

export const fetchCurrentUser = async () => {
  await connectToHub();
  if (!isConnected()) return null;
  try {
    return toUser(await account.get());
  } catch {
    return null;
  }
};

export const signInWithPassword = async ({ email, password }) => {
  await account.createEmailPasswordSession(email, password);
  return toUser(await account.get());
};

export const registerAccount = async ({ name, email, password }) => {
  await account.create(ID.unique(), email, password, name);
  const token = await account.createEmailToken(ID.unique(), email, true);
  return token.userId;
};

export const verifyEmailCode = async ({ userId, secret }) => {
  await account.createSession(userId, secret);
  return toUser(await account.get());
};

export const signOut = () => account.deleteSession("current");

export const requestPasswordRecovery = (email) =>
  account.createRecovery(email, `${window.location.origin}/password-recovery`);

export const completePasswordRecovery = ({ userId, secret, password }) =>
  account.updateRecovery(userId, secret, password);
