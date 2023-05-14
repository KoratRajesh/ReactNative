import {
  withAndroidManifest,
  AndroidConfig,
  ConfigPlugin,
} from '@expo/config-plugins';

const buildGradlePlugin: ConfigPlugin = (config) => {
  return withAndroidManifest(config, (ctx) => {
    const mainApplication = AndroidConfig.Manifest.getMainApplicationOrThrow(
      ctx.modResults
    );

    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      mainApplication,
      'com.snapchat.kit.sdk.clientId',
      '6faa09bb-1528-49d6-9826-9374a804e4f4'
    );

    return ctx;
  });
};

export default buildGradlePlugin;
