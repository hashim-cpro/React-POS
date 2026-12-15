export type SqlValue = string | number | null;

export type SqlRow = Record<string, unknown>;

export interface SqlExecutor {
  exec<T = SqlRow>(sql: string, params?: readonly unknown[]): Promise<T[]>;
}

export interface SqlStorage extends SqlExecutor {
  transaction<T>(work: (tx: SqlExecutor) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

export interface SqlDriver {
  run(sql: string, params: readonly SqlValue[]): Promise<SqlRow[]>;
  close(): Promise<void>;
}
