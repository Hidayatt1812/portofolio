const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Ensure Metro resolves assets from the entire project directory,
// including assets/public which contains portfolio images.
config.resolver.assetExts = [
  ...config.resolver.assetExts,
  'jpg', 'jpeg', 'png', 'gif', 'webp', 'svg',
];

// Watch the assets/public folder explicitly
config.watchFolders = [
  ...( config.watchFolders ?? []),
  path.resolve(__dirname, 'assets/public'),
];

module.exports = config;
