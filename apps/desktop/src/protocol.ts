import { net, protocol } from "electron";
import { existsSync } from "node:fs";
import { join, normalize } from "node:path";
import { pathToFileURL } from "node:url";

export const APP_SCHEME = "app";

export const registerScheme = () =>
  protocol.registerSchemesAsPrivileged([
    { scheme: APP_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
  ]);

export const resolveAsset = (root: string, pathname: string): string => {
  const requested = normalize(join(root, decodeURIComponent(pathname)));
  const insideRoot = requested.startsWith(root);
  return insideRoot && existsSync(requested) && !requested.endsWith("/") && pathname !== "/" ? requested : join(root, "index.html");
};

export const serveWebApp = (root: string) =>
  protocol.handle(APP_SCHEME, (request) => net.fetch(pathToFileURL(resolveAsset(root, new URL(request.url).pathname)).toString()));
