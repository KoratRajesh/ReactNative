const { getDefaultConfig } = require('expo/metro-config');

const defaultSourceExts =
  require('metro-config/src/defaults/defaults').sourceExts;

//console.log(defaultSourceExts)

const defaultConfig = getDefaultConfig(__dirname);

defaultConfig.resolver.assetExts = [...defaultConfig.resolver.assetExts, 'riv'];

(defaultConfig.resolver.sourceExts = process.env.RN_SRC_EXT
  ? process.env.RN_SRC_EXT.split(',').concat(defaultSourceExts)
  : defaultSourceExts),
  console.log(defaultConfig.resolver.sourceExts);

module.exports = defaultConfig;
