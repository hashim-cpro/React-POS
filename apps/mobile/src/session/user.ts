import { Account, type Client } from "appwrite";

export interface SignedInUser {
  id: string;
  email: string;
  name: string;
}

const signedInUser = async (account: Account): Promise<SignedInUser> => {
  const user = await account.get();
  return { id: user.$id, email: user.email, name: user.name };
};

export const currentUser = (client: Client): Promise<SignedInUser | null> => signedInUser(new Account(client)).catch(() => null);

export const signInWithPassword = async (client: Client, email: string, password: string): Promise<SignedInUser> => {
  const account = new Account(client);
  await account.createEmailPasswordSession({ email, password });
  return signedInUser(account);
};

export const signOutOf = async (client: Client): Promise<void> => {
  await new Account(client).deleteSession({ sessionId: "current" });
};
