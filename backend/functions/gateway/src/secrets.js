import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 32;

export const randomSecret = (bytes = 32) => randomBytes(bytes).toString("base64url");

export const hashSecret = (secret) => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(secret, salt, KEY_LENGTH).toString("hex")}`;
};

export const secretMatches = (secret, stored) => {
  const [salt, hash] = String(stored ?? "").split(":");
  if (!salt || !hash || typeof secret !== "string") return false;
  return timingSafeEqual(scryptSync(secret, salt, KEY_LENGTH), Buffer.from(hash, "hex"));
};
