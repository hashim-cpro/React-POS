export const ERROR_KINDS = {
  offline: { retryable: true, message: "You're offline." },
  network: { retryable: true, message: "Couldn't reach the server." },
  rateLimited: { retryable: true, message: "The server is busy." },
  server: { retryable: true, message: "The server had a problem." },
  unknown: { retryable: true, message: "Something went wrong." },
  auth: { retryable: false, message: "Your session has ended. Sign in again." },
  permission: { retryable: false, message: "This account isn't allowed to save this data." },
  config: { retryable: false, message: "The app isn't set up to store this data." },
  rejected: { retryable: false, message: "The server rejected this data." },
  tooLarge: { retryable: false, message: "This data is too large to save." },
  corrupt: { retryable: false, message: "Saved data couldn't be read." },
  storage: { retryable: false, message: "This device has run out of storage." },
};

export const EXPECTED_KINDS = ["auth", "rejected", "offline"];
