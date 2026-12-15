import { createId } from "@orderup/sync";

const DEVICE_KEY = "orderup-device-id";
const LOCAL_STAFF_ID = "local";

export const deviceId = () => {
  const saved = localStorage.getItem(DEVICE_KEY);
  if (saved) return saved;
  const created = createId();
  localStorage.setItem(DEVICE_KEY, created);
  return created;
};

export const staffIdFor = (user) => user?.id ?? LOCAL_STAFF_ID;
