import { Client, TablesDB, Teams, Users } from "node-appwrite";
import { createRows } from "./rows.js";

export const createServer = (req) => {
  const client = new Client()
    .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
    .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
    .setKey(req.headers["x-appwrite-key"]);
  const tables = new TablesDB(client);
  return { tables, rows: createRows(tables), teams: new Teams(client), users: new Users(client) };
};
