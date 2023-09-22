// eslint-disable-next-line @typescript-eslint/no-var-requires
const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function androidManifestPlugin(config) {
  return withAndroidManifest(config, async (config) => {
    let androidManifest = config.modResults.manifest;

    // add the tools to apply permission remove
    androidManifest.$ = {
      ...androidManifest.$,
      'xmlns:tools': 'http://schemas.android.com/tools',
    };

    // add remove property to the audio record permission
    androidManifest['uses-permission'] = androidManifest['uses-permission'].map(
      (perm) => {
        if (
          perm.$['android:name'] === 'android.permission.WRITE_EXTERNAL_STORAGE'
        ) {
          perm.$['tools:remove'] = 'android:maxSdkVersion';
        }
        return perm;
      }
    );

    return config;
  });
};
