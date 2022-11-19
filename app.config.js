const IS_STAGING = process.env.APP_VARIANT === 'staging';

const APP_NAME = IS_STAGING ? 'Schmooze (Staging)' : 'Schmooze';

const BUNDLE_IDENTIFIER = IS_STAGING
  ? 'com.schmoozeapps.schmooze.staging'
  : 'com.schmoozeapps.schmooze';

const FIREBASE_CONFIG_DIR = IS_STAGING
  ? './config/firebase/staging'
  : './config/firebase/production';

const ICON_PATH = IS_STAGING
  ? './assets/icon/staging.png'
  : './assets/icon/production.png';

const ADAPTIVE_ICON_PATH = IS_STAGING
  ? './assets/adaptive-icon/staging.png'
  : './assets/adaptive-icon/production.png';

export default {
  name: APP_NAME,
  slug: 'schmooze',
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  entryPoint: './src/App.tsx',
  jsEngine: 'hermes',
  androidStatusBar: { hidden: true },
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
  },
  updates: { fallbackToCacheTimeout: 0 },
  assetBundlePatterns: ['**/*'],
  ios: {
    bundleIdentifier: BUNDLE_IDENTIFIER,
    googleServicesFile: `${FIREBASE_CONFIG_DIR}/GoogleService-Info.plist`,
    icon: ICON_PATH,
    supportsTablet: true,
    usesAppleSignIn: true,
  },
  android: {
    adaptiveIcon: {
      foregroundImage: ADAPTIVE_ICON_PATH,
      backgroundColor: '#00000000',
    },
    googleServicesFile: `${FIREBASE_CONFIG_DIR}/google-services.json`,
    icon: ICON_PATH,
    package: BUNDLE_IDENTIFIER,
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    '@react-native-firebase/app',
    '@react-native-firebase/auth',
    '@react-native-google-signin/google-signin',
    'expo-apple-authentication',
    [
      'expo-build-properties',
      {
        ios: { useFrameworks: 'static' },
      },
    ],
    [
      'expo-navigation-bar',
      {
        position: 'absolute',
        visibility: 'hidden',
        behavior: 'inset-swipe',
        backgroundColor: '#00000080',
      },
    ],
    [
      'expo-image-picker',
      {
        // TODO: Decide permissions text.
        photosPermission:
          'Allow Schmooze to access your photos to let you select your pictures.',
      },
    ],
    [
      'expo-build-properties',
      {
        android: {
          enableProguardInReleaseBuilds: true,
          extraProguardRules: `
            -keep public class com.horcrux.svg.** {*;}
            
            -keep class com.swmansion.reanimated.** { *; }
            -keep class com.facebook.react.turbomodule.** { *; }

            -keep class expo.modules.** { *; }
          `,
        },
      },
    ],
  ],
  extra: {
    eas: { projectId: '06d4d554-1fe8-4c25-85fd-59d09938130c' },
    countryCode: IS_STAGING ? '+91' : '+1',
    countryName: IS_STAGING ? 'IN' : 'US',
    requestRetryCount: 3,
    termsAndConditionsUrl: 'https://lumosincai.wixsite.com/termsand-conditions',
  },
};
