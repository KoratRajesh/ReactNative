module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      [
        'module-resolver',
        {
          extensions: ['.js', '.jsx', '.ts', '.tsx'],
          alias: {
            '@api': './src/api',
            '@components': './src/components',
            '@foundation': './src/foundation',
            '@hooks': './src/hooks',
            '@images': './src/assets/images',
            '@navigation': './src/navigation',
            '@screens': './src/screens',
            '@storage': './src/storage',
          },
        },
      ],
      'module:react-native-dotenv',
      'babel-preset-expo',
    ],
  };
};
