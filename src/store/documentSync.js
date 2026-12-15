const SAVE_DELAY = 1500;

const changedKeys = (previous, next) => Object.keys(next).filter((key) => previous[key] !== next[key]);

export const createDocumentSync = ({ selectParts, canSave, save, ignored = [] }) => {
  let timer;
  const pending = new Set();
  return (store) => (next) => (action) => {
    const before = selectParts(store.getState());
    const result = next(action);
    const state = store.getState();
    const after = selectParts(state);
    const keys = changedKeys(before, after);
    if (!keys.length || ignored.includes(action.type) || !canSave(state)) return result;
    keys.forEach((key) => pending.add(key));
    clearTimeout(timer);
    timer = setTimeout(() => {
      const latest = store.getState();
      if (canSave(latest)) save([...pending], selectParts(latest), latest);
      pending.clear();
    }, SAVE_DELAY);
    return result;
  };
};
