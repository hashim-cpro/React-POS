import { useContext } from "react";
import { SessionContext, type Session } from "./SessionContext.ts";

export const useSession = (): Session => {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside a SessionProvider");
  return session;
};
