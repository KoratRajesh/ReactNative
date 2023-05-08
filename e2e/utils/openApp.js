/* eslint-disable no-undef */
/* eslint-disable @typescript-eslint/no-var-requires */
const appConfig = require('../../app.config.ts');
const { resolveConfig } = require('detox/internals');

const platform = device.getPlatform();

module.exports.openApp = async function openApp() {
  const config = await resolveConfig();
  if (config.configurationName.split('.')[1] === 'debug') {
    return await openAppForDebugBuild(platform);
  } else {
    return await device.launchApp({
      newInstance: true,
      permissions: { location: 'YES', notifications: 'YES' }, //iOS only, think of solution for android
    });
  }
};

async function openAppForDebugBuild(platform) {
  const deepLinkUrl = process.env.EXPO_USE_UPDATES
    ? // Testing latest published EAS update for the test_debug channel
      getDeepLinkUrl(getLatestUpdateUrl())
    : // Local testing with packager
      getDeepLinkUrl(getDevLauncherPackagerUrl(platform));

  if (platform === 'ios') {
    await device.launchApp({
      newInstance: true,
    });
    sleep(3000);
    await device.openURL({
      url: deepLinkUrl,
    });
  } else {
    await device.launchApp({
      newInstance: true,
      url: deepLinkUrl,
    });
  }

  await sleep(3000);
}

// exp+schmooze://expo-development-client/?url=http%3A%2F%2F192.168.1.141%3A8081

const getDeepLinkUrl = (url) => {
  console.log(url);
  if (platform === 'android')
    return `exp+schmooze://expo-development-client/?url=http%3A%2F%2F10.0.2.2%3A8081`;
  return `exp+schmooze://expo-development-client/?url=http%3A%2F%2F192.168.1.141%3A8081`;
};

const getDevLauncherPackagerUrl = (platform) =>
  `http://localhost:8081/index.bundle?platform=${platform}&dev=true&minify=false&disableOnboarding=1`;

const getLatestUpdateUrl = () =>
  `https://u.expo.dev/${getAppId()}?channel-name=test_debug&disableOnboarding=1`;

const getAppId = () => appConfig?.expo?.extra?.eas?.projectId ?? '';

const sleep = (t) => new Promise((res) => setTimeout(res, t));
