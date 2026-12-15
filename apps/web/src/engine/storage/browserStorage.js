import memoryStorage from "./memoryStorage";

export default function browserStorage() {
  try {
    const storage = globalThis.localStorage;
    storage.getItem("");
    return storage;
  } catch {
    return memoryStorage();
  }
}
