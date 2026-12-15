export const createLeadership = ({ name, locks = globalThis.navigator?.locks }) => {
  let leading = false;
  let release = null;
  let controller = null;

  const start = (onChange) => {
    if (!locks?.request) {
      leading = true;
      onChange(true);
      return;
    }
    controller = new AbortController();
    locks
      .request(name, { signal: controller.signal }, () => {
        leading = true;
        onChange(true);
        return new Promise((resolve) => {
          release = resolve;
        });
      })
      .catch(() => undefined);
  };

  const stop = () => {
    controller?.abort();
    release?.();
    leading = false;
    release = null;
  };

  return { start, stop, isLeader: () => leading };
};

export const createBroadcast = ({ name, Channel = globalThis.BroadcastChannel }) => {
  if (!Channel) return { post: () => undefined, listen: () => () => undefined, close: () => undefined };
  const channel = new Channel(name);
  return {
    post: (message) => channel.postMessage(message),
    listen: (listener) => {
      const onMessage = (event) => listener(event.data);
      channel.addEventListener("message", onMessage);
      return () => channel.removeEventListener("message", onMessage);
    },
    close: () => channel.close(),
  };
};
