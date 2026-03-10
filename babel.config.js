module.exports = function (api) {
  const isProduction = api.env('production');

  return {
    presets: [
      [
        'babel-preset-expo',
        {
          unstable_transformImportMeta: true,
        },
      ],
    ],
    plugins: [
      'babel-plugin-react-compiler', // must run first!
      ['@babel/plugin-proposal-decorators', { legacy: true }],

      // './babel-plugin-auto-hitslop.js',
      [
        require.resolve('babel-plugin-module-resolver'),
        {
          extensions: ['.js', '.jsx', '.ts', '.tsx'],
          alias: {
            '@api': './src/api',
            '@assets': './src/assets',
            '@components': './src/components',
            '@foundation': './src/foundation',
            '@db': './src/db',
            '@hooks': './src/hooks',
            '@images': './src/assets/images',
            '@lottie': './src/assets/lottie',
            '@managers': './src/managers',
            '@navigation': './src/navigation',
            '@providers': './src/providers',
            '@rive': './src/assets/rive',
            '@storage': './src/storage',
            '@types': './src/types',
            '@utils': './src/utils',
          },
        },
      ],
      '@babel/plugin-transform-class-static-block',
      isProduction && [
        'transform-remove-console',
        { exclude: ['error', 'warn'] },
      ],
      /**
       * @note Reanimated plugin has to be the last item in the array.
       * @refer https://docs.swmansion.com/react-native-reanimated/docs/next/fundamentals/installation#babel-plugin
       */
      'react-native-reanimated/plugin',
    ].filter(Boolean),
  };
};
