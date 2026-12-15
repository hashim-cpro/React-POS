export const ENGINE_TABLES: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS "_meta" ("key" TEXT PRIMARY KEY NOT NULL, "value" TEXT)`,
  `CREATE TABLE IF NOT EXISTS "_outbox" ("seq" INTEGER PRIMARY KEY AUTOINCREMENT, "tableName" TEXT NOT NULL, "rowId" TEXT NOT NULL, "kind" TEXT NOT NULL, "createdAt" TEXT NOT NULL, "attempts" INTEGER NOT NULL DEFAULT 0, "lastError" TEXT)`,
  `CREATE INDEX IF NOT EXISTS "_outbox__by_row" ON "_outbox" ("tableName", "rowId")`,
  `CREATE TABLE IF NOT EXISTS "_cursors" ("tableName" TEXT PRIMARY KEY NOT NULL, "cursor" TEXT, "syncedAt" TEXT)`,
  `CREATE TABLE IF NOT EXISTS "_rejections" ("id" TEXT PRIMARY KEY NOT NULL, "tableName" TEXT NOT NULL, "rowId" TEXT NOT NULL, "createdAt" TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS "_rejection_problems" ("rejectionId" TEXT NOT NULL, "position" INTEGER NOT NULL, "message" TEXT NOT NULL, PRIMARY KEY ("rejectionId", "position"))`,
  `CREATE TABLE IF NOT EXISTS "_provisional" ("tableName" TEXT NOT NULL, "rowId" TEXT NOT NULL, "documentTable" TEXT NOT NULL, "documentId" TEXT NOT NULL, "accepted" INTEGER NOT NULL DEFAULT 0, PRIMARY KEY ("tableName", "rowId"))`,
  `CREATE INDEX IF NOT EXISTS "_provisional__by_document" ON "_provisional" ("documentTable", "documentId")`,
];
