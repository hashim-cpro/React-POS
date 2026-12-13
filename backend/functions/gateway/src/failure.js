export class Failure extends Error {
  constructor(code, status = 400) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

export const fail = (code, status) => {
  throw new Failure(code, status);
};

export const required = (value, code) => value ?? fail(code, 404);
