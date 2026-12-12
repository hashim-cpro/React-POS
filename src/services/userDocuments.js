import { ID, Query } from "appwrite";
import { appwriteConfig, databases } from "./appwrite";

const findDocument = async (collectionId, userId) => {
  const { documents } = await databases.listDocuments(appwriteConfig.databaseId, collectionId, [
    Query.equal("userId", userId),
  ]);
  return documents[0];
};

export const readUserDocument = async (collectionId, userId) => {
  const document = await findDocument(collectionId, userId);
  return document ? JSON.parse(document.data) : undefined;
};

export const writeUserDocument = async (collectionId, userId, data) => {
  const document = await findDocument(collectionId, userId);
  const payload = { data: JSON.stringify(data) };
  return document
    ? databases.updateDocument(appwriteConfig.databaseId, collectionId, document.$id, payload)
    : databases.createDocument(appwriteConfig.databaseId, collectionId, ID.unique(), {
        ...payload,
        userId,
      });
};
