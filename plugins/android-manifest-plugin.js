'use strict';
exports.__esModule = true;
// eslint-disable-next-line @typescript-eslint/no-var-requires
var config_plugins_1 = require('@expo/config-plugins');
var buildGradlePlugin = function (config) {
  return (0, config_plugins_1.withAndroidManifest)(config, function (ctx) {
    var mainApplication =
      config_plugins_1.AndroidConfig.Manifest.getMainApplicationOrThrow(
        ctx.modResults
      );
    config_plugins_1.AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      mainApplication,
      'com.snapchat.kit.sdk.clientId',
      'INSERT_YOUR_OAUTH_CLIENT_ID'
    );
    return ctx;
  });
};
exports['default'] = buildGradlePlugin;
