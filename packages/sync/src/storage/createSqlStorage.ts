import { createSerial } from "../util/serial.ts";
import { toSqlValues } from "./bind.ts";
import type { SqlDriver, SqlExecutor, SqlRow, SqlStorage } from "./types.ts";

export const createSqlStorage = (connect: () => Promise<SqlDriver>): SqlStorage => {
  let driver: Promise<SqlDriver> | undefined;
  const exclusive = createSerial();

  const open = () => (driver ??= connect());

  const run = async <T>(sql: string, params?: readonly unknown[]): Promise<T[]> =>
    (await (await open()).run(sql, toSqlValues(params))) as T[];

  const tx: SqlExecutor = { exec: run };

  return {
    exec: <T = SqlRow>(sql: string, params?: readonly unknown[]) => exclusive(() => run<T>(sql, params)),
    transaction: <T>(work: (executor: SqlExecutor) => Promise<T>) =>
      exclusive(async () => {
        await run("BEGIN IMMEDIATE");
        try {
          const result = await work(tx);
          await run("COMMIT");
          return result;
        } catch (error) {
          await run("ROLLBACK");
          throw error;
        }
      }),
    close: () =>
      exclusive(async () => {
        if (!driver) return;
        const current = await driver;
        driver = undefined;
        await current.close();
      }),
  };
};
