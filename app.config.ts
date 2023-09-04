import { ExpoConfig } from '@expo/config-types';

const currentDate = new Date();
const year = currentDate.getUTCFullYear();
const month =
  currentDate.getUTCMonth() + 1 > 9
    ? currentDate.getUTCMonth() + 1
    : `0${currentDate.getUTCMonth() + 1}`;
const date =
  currentDate.getUTCDate() > 9
    ? currentDate.getUTCDate()
    : `0${currentDate.getUTCDate()}`;
const hour =
  currentDate.getUTCHours() > 9
    ? currentDate.getUTCHours()
    : `0${currentDate.getUTCHours()}`;
const minute =
  currentDate.getUTCMinutes() > 9
    ? currentDate.getUTCMinutes()
    : `0${currentDate.getUTCMinutes()}`;

const IS_STAGING = process.env.APP_VARIANT === 'staging';
const APP_VERSION = '4.1.11';
const BUILD_VERSION = `${year}${month}${date}${hour}${minute}`;

const APP_NAME = IS_STAGING ? 'Schmooze (Staging)' : 'Schmooze';

const ANDROID_BUNDLE_IDENTIFIER = IS_STAGING
  ? 'com.schmoozeapps.schmooze.staging'
  : 'com.schmoozeapps.schmooze';

const IOS_BUNDLE_IDENTIFIER = IS_STAGING
  ? 'com.schmoozeapps.schmooze.staging'
  : 'com.schmoozeapps.v1';

const FIREBASE_CONFIG_DIR = IS_STAGING
  ? './config/firebase/staging'
  : './config/firebase/production';

const ICON_PATH = IS_STAGING
  ? './assets/icon/staging.png'
  : './assets/icon/production.png';

// const ADAPTIVE_ICON_PATH = IS_STAGING
//   ? './assets/adaptive-icon/staging.png'
//   : './assets/adaptive-icon/production.png';

const CLOUDINARY_CLOUD_NAME = 'schmooze';

const config: ExpoConfig = {
  name: APP_NAME,
  slug: 'schmooze',
  scheme: 'schmooze',
  owner: 'schmooze',
  version: APP_VERSION,

  // OTA Update
  // updates: {
  //   fallbackToCacheTimeout: 30000,
  //   url: 'https://u.expo.dev/06d4d554-1fe8-4c25-85fd-59d09938130c',
  // },
  // runtimeVersion: {
  //   policy: 'appVersion',
  // },
  // Device Properties
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  androidStatusBar: { hidden: true },

  // Icons, Assets, and Bundling
  assetBundlePatterns: ['**/*'],
  splash: {
    image: './assets/splash.png',
    resizeMode: 'cover',
    backgroundColor: '#CDE7F9',
  },
  web: { favicon: './assets/favicon.png' },

  // iOS Config
  ios: {
    associatedDomains: [
      'applinks:schmooze.onelink.me',
      'applinks:link.schmooze.tech',
      'applinks:join.schmooze.tech',
    ],
    bundleIdentifier: IOS_BUNDLE_IDENTIFIER,
    buildNumber: BUILD_VERSION,
    config: { usesNonExemptEncryption: false },
    googleServicesFile: `${FIREBASE_CONFIG_DIR}/GoogleService-Info.plist`,
    icon: ICON_PATH,
    supportsTablet: true,
    usesAppleSignIn: true,
    infoPlist: {
      CADisableMinimumFrameDurationOnPhone: true,
      LSApplicationQueriesSchemes: [
        'facebook',
        'fb',
        'fb-messenger',
        'fbshareextension',
        'instagram',
        'instagram-stories',
        'mailto',
        'sms',
        'itms-apps',
        'snapchat',
        'twitter',
        'whatsapp',
      ],
      SCSDKClientId: '6faa09bb-1528-49d6-9826-9374a804e4f4',
      UIBackgroundModes: ['fetch', 'remote-notification'],
    },
  },

  // Android Config
  android: {
    // adaptiveIcon: {
    //   foregroundImage: ADAPTIVE_ICON_PATH,
    //   backgroundColor: '#00000000',
    // },
    versionCode: 126,
    googleServicesFile: `${FIREBASE_CONFIG_DIR}/google-services.json`,
    icon: ICON_PATH,
    package: ANDROID_BUNDLE_IDENTIFIER,
    intentFilters: [
      {
        action: 'VIEW',
        data: [
          {
            scheme: 'https',
            host: 'join.schmooze.tech',
          },
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
      {
        action: 'VIEW',
        data: [
          {
            scheme: 'https',
            host: 'link.schmooze.tech',
          },
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
      {
        action: 'VIEW',
        data: [
          {
            scheme: 'schmooze', // <<-- uri scheme as configured on AF dashboard
          },
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
  },

  // Runtime Config and Config Plugins (Build Plugins for Packages)
  jsEngine: 'hermes',
  plugins: [
    '@react-native-firebase/app',
    '@react-native-firebase/auth',
    '@react-native-google-signin/google-signin',
    'expo-apple-authentication',
    '@react-native-firebase/crashlytics',
    [
      'expo-contacts',
      {
        contactsPermission: `${APP_NAME} needs your contacts permission to share memes with your friends in your contact list and have fun together.`,
      },
    ],
    [
      'react-native-iap',
      {
        paymentProvider: 'Play Store', // play ...
      },
    ],
    [
      '@morrowdigital/watermelondb-expo-plugin',
      {
        databases: ['morrow.db'],
      },
    ],
    [
      'expo-contacts',
      {
        contactsPermission: `${APP_NAME} needs your contacts permission to share memes with your friends in your contact list and have fun together.`,
      },
    ],
    [
      'expo-build-properties',
      {
        ios: {
          useFrameworks: 'static',
          deploymentTarget: '14.0',
        },
        android: {
          kotlinVersion: '1.8.0',
          enableProguardInReleaseBuilds: true,
          extraProguardRules: `
            # Original Proguard rules
        
            -keep public class * extends com.bumptech.glide.module.LibraryGlideModule
            -keep public class * implements com.bumptech.glide.module.GlideModule
            -keep class * extends com.bumptech.glide.module.AppGlideModule {
            <init>(...);
            }
            -keep public enum com.bumptech.glide.load.ImageHeaderParser$** {
              **[] $VALUES;
              public *;
            }
            -keep class com.bumptech.glide.load.data.ParcelFileDescriptorRewinder$InternalRewinder {
              *** rewind();
            }

            -keep public class com.bumptech.glide.request.ThumbnailRequestCoordinator {
              *;
            }

            -dontwarn com.bumptech.glide.load.resource.bitmap.VideoDecoder

            # https://bumptech.github.io/glide/doc/configuration.html#applications

            -keep class com.bumptech.glide.GeneratedAppGlideModuleImpl

            -keep public class com.bumptech.glide.integration.webp.WebpImage { *; }
            -keep public class com.bumptech.glide.integration.webp.WebpFrame { *; }
            -keep public class com.bumptech.glide.integration.webp.WebpBitmapFactory { *; }
        
            # Additional Proguard rules for Expo Image
        
            -keep public class expo.modules.imageloader.ImageLoaderModule
            -keep public class expo.modules.imageloader.ImageLoaderModule$LoaderFactoryHolder
          `,
        },
      },
    ],
    [
      'expo-location',
      {
        locationAlwaysAndWhenInUsePermission: `Allow ${APP_NAME} to use your location to match with other people in your area.`,
        locationAlwaysPermission: `Allow ${APP_NAME} to use your location to match with other people in your area.`,
        locationWhenInUsePermission: `Allow ${APP_NAME} to use your location to match with other people in your area.`,
      },
    ],
    [
      'expo-media-library',
      {
        photosPermission: `${APP_NAME} needs access to your gallery to upload pictures to showcase on your profile`,
        savePhotosPermission: `Allow ${APP_NAME} to save memes to your gallery.`,
        isAccessMediaLocationEnabled: true,
      },
    ],
    [
      'with-rn-image-crop-picker',
      {
        PhotoLibraryUsageDescription: `${APP_NAME} needs access to your gallery to upload pictures to showcase on your profile`,
        CameraUsageDescription: `${APP_NAME} needs access to your camera to capture and upload pictures to showcase on your profile`,
        NSContactsUsageDescription: `${APP_NAME} needs your contacts permission to share memes with your friends in your contact list and have fun together.`,
      },
    ],
    ['react-native-appsflyer', {}],
  ],

  // Data and Keys
  extra: {
    appsflyerKeys: {
      appId: '1551217274',
      devKey: 'sgS8abVHhAeHMXafzVAzXT',
      oneLinkId: 'q0DU',
    },
    appsFlyerOptions: {
      brandDomain: 'link.schmooze.tech',
      campaign: 'invite_friends',
    },
    eas: { projectId: '06d4d554-1fe8-4c25-85fd-59d09938130c' },
    giphyApiKey: 'rrWF7aey5R32v999afu0bUx3Sp1e6a2Q',
    gSignInWebClientId: IS_STAGING
      ? '875669912739-0lcv3j6sv1ajmbvqhq79c4oc1e0sihvv.apps.googleusercontent.com'
      : '748286713278-8eudsui7fjihndprg1tf7d0p3bga4rm8.apps.googleusercontent.com',
    instagramAppId: '706012913741273',
    storageEncryptionKey: IS_STAGING ? '8212F8EC59373' : 'FF5FD4295938E',
    tmdbApiKey: 'd3939a86734a22b768c09cbbda9edfda',
    uxCamAppKey: 'p7eufd3xbj3y4cf',

    // Data variables
    apiOrigin: IS_STAGING
      ? 'https://viserion.schmooze.tech'
      : 'https://drogon.schmooze.tech',
    appDomain: 'https://schmooze.app/',
    chatMessagesBatchSize: 20,
    chatMessageReplyTextLimit: 60,
    cloudinaryCloudName: CLOUDINARY_CLOUD_NAME,
    cloudinaryDomain: `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}`,
    cloudinaryPresets: {
      chat: IS_STAGING
        ? 'nuzbipda-staging-chat-images'
        : 'zjvwl1jn-chat-images',
      userPics: IS_STAGING
        ? 'nnrw2tr0-staging-user-profile-pics'
        : 'rwzwfavz-user-profile-pics',
      userMemes: IS_STAGING
        ? 'lcfnksw5-staging-user-memes'
        : 'jgppk1fx-user-memes',
    },
    countryCode: '+91',
    countryName: 'IN',
    matchCardsMaxCount: 3,
    otpLength: 6,
    privacyPolicyUrl: 'https://privacy-policy.schmooze.tech/',
    faqUrl:
      'https://schmooze.notion.site/Schmooze-FAQs-8964f72fd55943fb9f292beca88fb4c3',
    renderedSwipeableMemesCount: 3,
    requestRetryCount: 3,
    termsAndConditionsUrl: 'https://terms-of-use.schmooze.tech/',
    userBingeListMaxCount: 4,
    userMaxAge: 45,
    userMaxMatchDistance: 120,
    userMemesMaxCount: 4,
    userMemeVibeMinCount: 3,
    userMinAge: 18,
    userMinMatchDistance: 5,
    userPhotoDumpMaxCount: 4,
    userPlaylistMaxCount: 4,
    userPromptAnswerMaxLength: 200,
  },
};

export default config;
