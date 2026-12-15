import { ID, Query } from "appwrite";
import EngineError from "../errors/EngineError";
import { appwriteConfig } from "./appwriteConfig";
import { databases } from "./appwriteClient";
import guarded from "./guarded";

const findDocument = async (collectionId, userId) => {
  const { documents } = await databases.listDocuments(appwriteConfig.databaseId, collectionId, [
    Query.equal("userId", userId),
  ]);
  return documents[0];
};

const parseData = (document) => {
  try {
    return JSON.parse(document.data);
  } catch (error) {
    throw new EngineError("corrupt", { cause: error });
  }
};

export const readUserDocument = (collectionId, userId) =>
  guarded(async () => {
    const document = await findDocument(collectionId, userId);
    return document ? parseData(document) : undefined;
  });

export const writeUserDocument = (collectionId, userId, data) =>
  guarded(async () => {
    const document = await findDocument(collectionId, userId);
    const payload = { data: JSON.stringify(data) };
    return document
      ? databases.updateDocument(appwriteConfig.databaseId, collectionId, document.$id, payload)
      : databases.createDocument(appwriteConfig.databaseId, collectionId, ID.unique(), { ...payload, userId });
  });
