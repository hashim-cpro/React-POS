export default function createOutbox(initialKeys = []) {
  const keys = new Set(initialKeys);
  return {
    add: (list) => list.forEach((key) => keys.add(key)),
    take: (canSend) => {
      const taken = [...keys].filter(canSend);
      taken.forEach((key) => keys.delete(key));
      return taken;
    },
    has: (key) => keys.has(key),
    list: () => [...keys],
    clear: () => keys.clear(),
    size: () => keys.size,
  };
}
