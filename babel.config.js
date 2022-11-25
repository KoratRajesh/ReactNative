module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        require.resolve('babel-plugin-module-resolver'),
        {
          extensions: ['.js', '.jsx', '.ts', '.tsx'],
          alias: {
            '@api': './src/api',
            '@assets': './src/assets',
            '@components': './src/components',
            '@foundation': './src/foundation',
            '@hooks': './src/hooks',
            '@images': './src/assets/images',
            '@navigation': './src/navigation',
            '@providers': './src/providers',
            '@routes': './src/Routes',
            '@screens': './src/screens',
            '@storage': './src/storage',
            '@types': './src/types',
            '@utils': './src/utils',
          },
        },
      ],
      'module:react-native-dotenv',

      /**
       * @note Reanimated plugin has to be the last item in the array.
       * @refer https://docs.swmansion.com/react-native-reanimated/docs/next/fundamentals/installation#babel-plugin
       */
      'react-native-reanimated/plugin',
    ],
  };
};
