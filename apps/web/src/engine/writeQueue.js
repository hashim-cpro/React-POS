let tail = Promise.resolve();
let reportFailure = (error, label) => console.error(`Could not save ${label}`, error);

export const onWriteFailed = (handler) => {
  reportFailure = handler;
};

export const enqueueWrite = (work, label) => {
  tail = tail.then(work).catch((error) => reportFailure(error, label));
  return tail;
};

export const writesSettled = async () => {
  let current;
  do {
    current = tail;
    await current;
  } while (current !== tail);
};
