export class MoneyError extends Error {
  override name = "MoneyError";
}

export class PostingError extends Error {
  override name = "PostingError";
}

export class InvariantError extends Error {
  override name = "InvariantError";
}
