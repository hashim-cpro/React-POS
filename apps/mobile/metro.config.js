const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");
const singletons = ["react", "react-native"];

const config = getDefaultConfig(projectRoot);

config.watchFolders = [
  path.join(workspaceRoot, "node_modules"),
  path.join(workspaceRoot, "packages"),
  path.join(workspaceRoot, "backend/generated"),
  path.join(workspaceRoot, "backend/seed"),
];

config.resolver.nodeModulesPaths = [path.join(projectRoot, "node_modules"), path.join(workspaceRoot, "node_modules")];

const isSingleton = (moduleName) => singletons.some((name) => moduleName === name || moduleName.startsWith(`${name}/`));

config.resolver.resolveRequest = (context, moduleName, platform) =>
  context.resolveRequest(
    isSingleton(moduleName) ? { ...context, originModulePath: path.join(projectRoot, "package.json") } : context,
    moduleName,
    platform,
  );

module.exports = config;
