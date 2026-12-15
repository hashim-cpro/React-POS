export interface RetryOptions {
  baseMs: number;
  maxMs: number;
}

export const DEFAULT_RETRY: RetryOptions = { baseMs: 1000, maxMs: 60000 };

export const backoffDelay = (failures: number, options: RetryOptions, random: () => number = Math.random): number => {
  const ceiling = Math.min(options.maxMs, options.baseMs * 2 ** Math.max(0, failures - 1));
  return Math.round(ceiling / 2 + (random() * ceiling) / 2);
};
