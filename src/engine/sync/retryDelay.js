export const BASE_RETRY_DELAY = 2000;
export const MAX_RETRY_DELAY = 60000;

export default function retryDelay(attempt, random = Math.random) {
  const ceiling = Math.min(MAX_RETRY_DELAY, BASE_RETRY_DELAY * 2 ** attempt);
  return Math.round(ceiling / 2 + (random() * ceiling) / 2);
}
