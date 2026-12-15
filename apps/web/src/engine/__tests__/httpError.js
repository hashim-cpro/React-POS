export const httpError = (code, message = `HTTP ${code}`) => Object.assign(new Error(message), { code });
