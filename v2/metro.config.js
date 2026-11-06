const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

// Restrict Metro to resolve modules from v2/node_modules first and only
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
];

// Block the parent workspace node_modules so duplicate react-native instances are never bundled
const parentNodeModules = path.resolve(projectRoot, '..', 'node_modules');
const escapedParent = parentNodeModules.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');

config.resolver.blockList = [
  new RegExp(`^${escapedParent}(?:/.*)?$`),
];

module.exports = config;
