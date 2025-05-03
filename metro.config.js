const { getDefaultConfig } = require('expo/metro-config');
const defaultConfig = getDefaultConfig(__dirname);

// Add custom configuration
defaultConfig.resolver.resolverMainFields = ['react-native', 'browser', 'main'];
defaultConfig.resolver.extraNodeModules = {
  'react-dom': require.resolve('react-native'),
  react: require.resolve('react'),
};
// Add necessary transforms
// defaultConfig.transformer.getTransformOptions = async () => ({
//   transform: {
//     experimentalImportSupport: false,
//     inlineRequires: true,
//   },
// });

// Add specific module resolution for @tanstack/react-query
defaultConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react-dom') {
    return {
      filePath: require.resolve('react-native'),
      type: 'sourceFile',
    };
  }
  return context.resolveRequest(context, moduleName, platform);
};

// Enable the new architecture
defaultConfig.transformer.minifierPath = require.resolve('metro-minify-terser');
defaultConfig.transformer.minifierConfig = {
  // Terser options
  ecma: 8,
  keep_classnames: true,
  keep_fnames: true,
  module: true,
};

module.exports = defaultConfig;
