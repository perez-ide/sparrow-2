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

const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react-native-web/dist/exports/AssetRegistry') {
    return {
      filePath: path.resolve(
        projectRoot,
        'node_modules/@react-native/assets-registry/registry.js'
      ),
      type: 'sourceFile',
    };
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
