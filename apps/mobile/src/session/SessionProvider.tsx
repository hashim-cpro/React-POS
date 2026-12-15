import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Client } from "appwrite";
import { createClient } from "../engine/appwrite.ts";
import { isConfigured, normalizeSettings, type ServerSettings } from "../lib/serverSettings.ts";
import { saveServerSettings } from "../platform/storedValues.ts";
import { SessionContext, type Boot, type Session } from "./SessionContext.ts";
import { currentUser, signInWithPassword, signOutOf, type SignedInUser } from "./user.ts";

interface SessionProviderProps {
  boot: Boot;
  children: ReactNode;
}

interface CheckedUser {
  client: Client | null;
  user: SignedInUser | null;
}

const NOT_CHECKED: CheckedUser = { client: null, user: null };

export const SessionProvider = ({ boot, children }: SessionProviderProps) => {
  const [settings, setSettings] = useState(boot.settings);
  const client = useMemo(() => (isConfigured(settings) ? createClient(settings) : null), [settings]);
  const [checked, setChecked] = useState<CheckedUser>(NOT_CHECKED);

  useEffect(() => {
    let active = true;
    const found = client ? currentUser(client) : Promise.resolve(null);
    void found.then((user) => {
      if (active) setChecked({ client, user });
    });
    return () => {
      active = false;
    };
  }, [client]);

  const userChecked = checked.client === client && (client !== null || checked !== NOT_CHECKED);
  const user = userChecked ? checked.user : null;

  const saveSettings = useCallback(async (next: ServerSettings) => {
    const normalized = normalizeSettings(next);
    await saveServerSettings(normalized);
    setSettings(normalized);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!client) throw new Error("Set the server address and project first");
      setChecked({ client, user: await signInWithPassword(client, email.trim(), password) });
    },
    [client],
  );

  const signOut = useCallback(async () => {
    if (client) await signOutOf(client);
    setChecked({ client, user: null });
  }, [client]);

  const session = useMemo<Session>(
    () => ({ db: boot.db, deviceId: boot.deviceId, settings, client, user, userChecked, saveSettings, signIn, signOut }),
    [boot, settings, client, user, userChecked, saveSettings, signIn, signOut],
  );

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
};
