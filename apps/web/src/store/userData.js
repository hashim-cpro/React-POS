import { createAsyncThunk } from "@reduxjs/toolkit";
import { appwriteConfig } from "../services/appwrite";
import { readUserDocument } from "../services/userDocuments";

export const persistedCollections = appwriteConfig.collections;

export const loadUserData = createAsyncThunk("userData/load", async (userId) => {
  const entries = await Promise.all(
    Object.entries(persistedCollections)
      .filter(([, collectionId]) => collectionId)
      .map(async ([key, collectionId]) => [key, await readUserDocument(collectionId, userId)])
  );
  return Object.fromEntries(entries);
});
