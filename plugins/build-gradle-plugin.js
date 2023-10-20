'use strict';
exports.__esModule = true;
// eslint-disable-next-line @typescript-eslint/no-var-requires
var config_plugins_1 = require('@expo/config-plugins');
var withAndroidSplashScreen = function (config) {
  return (0, config_plugins_1.withProjectBuildGradle)(config, function (c) {
    // https://dash.applovin.com/documentation/mediation/react-native/getting-started/integration#android-instructions
    if (
      c.modResults.contents.includes(
        '\nproject.ext { excludeAppGlideModule = true}'
      )
    ) {
      return c;
    }
    c.modResults.contents += '\nproject.ext { excludeAppGlideModule = true}';
    return c;
  });
};
exports['default'] = withAndroidSplashScreen;
