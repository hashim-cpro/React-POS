export default function jsonStore(storage, key) {
  return {
    read() {
      try {
        return JSON.parse(storage.getItem(key)) ?? undefined;
      } catch {
        return undefined;
      }
    },
    write(value) {
      storage.setItem(key, JSON.stringify(value));
    },
    clear() {
      storage.removeItem(key);
    },
  };
}
