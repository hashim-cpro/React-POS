import { createContext } from "react";
import type { Client } from "appwrite";
import type { SQLiteDatabase } from "expo-sqlite";
import type { ServerSettings } from "../lib/serverSettings.ts";
import type { SignedInUser } from "./user.ts";

export interface Boot {
  db: SQLiteDatabase;
  deviceId: string;
  settings: ServerSettings;
}

export interface Session {
  db: SQLiteDatabase;
  deviceId: string;
  settings: ServerSettings;
  client: Client | null;
  user: SignedInUser | null;
  userChecked: boolean;
  saveSettings(next: ServerSettings): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}

export const SessionContext = createContext<Session | null>(null);
