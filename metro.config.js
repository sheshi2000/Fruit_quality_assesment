const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add .bin and .json files to asset extensions so they can be bundled
config.resolver.assetExts.push('bin', 'json');

module.exports = config;
