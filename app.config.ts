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
const APP_VERSION = '4.1.31';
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
    versionCode: 176,
    userInterfaceStyle: 'light',
    googleServicesFile: `${FIREBASE_CONFIG_DIR}/google-services.json`,
    softwareKeyboardLayoutMode: 'pan',
    icon: ICON_PATH,
    package: ANDROID_BUNDLE_IDENTIFIER,
    intentFilters: [
      {
        action: 'VIEW',
        data: [
          {
            scheme: 'https',
            host: 'join.schmooze.tech',
            pathPrefix: '/q0DU',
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
            pathPrefix: '/q0DU',
          },
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
      {
        action: 'VIEW',
        data: [
          {
            scheme: 'https',
            host: 'schmooze.onelink.me',
            pathPrefix: '/q0DU',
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
    'expo-font',
    'expo-secure-store',
    '@react-native-firebase/app',
    '@react-native-firebase/auth',
    '@react-native-google-signin/google-signin',
    'expo-apple-authentication',
    '@react-native-firebase/crashlytics',
    './plugin/manifest-edit',
    [
      'expo-contacts',
      {
        contactsPermission: `${APP_NAME} needs your contacts permission to share memes with your friends in your contact list and have fun together.`,
      },
    ],
    [
      'expo-notifications',
      {
        icon: './src/assets/images/notif_icon.png',
        color: '#FFFFFF',
        sounds: ['./src/assets/sounds/notif_sound.wav'],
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
            -keep public class com.dylanvann.fastimage.* {*;}
            -keep public class com.dylanvann.fastimage.** {*;}
            -keep public class * extends com.bumptech.glide.module.AppGlideModule
            -keep public class * implements com.bumptech.glide.module.GlideModule
            -keep class * extends com.bumptech.glide.module.AppGlideModule {
            <init>(...);
            }
            -keep public enum com.bumptech.glide.load.ImageHeaderParser$** {
              **[] $VALUES;
              public *;
            }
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
    spotifyKeys: {
      clientId: '035ddb3d35ac42dfbf2d42e3de76b51d',
      clientSecret: '41ae5cbc044945648105b997ddd060b6',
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
      'https://schmooze.notion.site/Got-questions-8964f72fd55943fb9f292beca88fb4c3?pvs=4',
    renderedSwipeableMemesCount: 3,
    requestRetryCount: 3,
    termsAndConditionsUrl: 'https://terms-of-use.schmooze.tech/',
    userBingeListMaxCount: 4,
    userMaxAge: 45,
    userMaxMatchDistance: 120,
    maxSelectableUgcMemes: 8,
    userMemesMaxCount: 4,
    userMemeVibeMinCount: 3,
    userMinAge: 18,
    userMinMatchDistance: 5,
    userPhotoDumpMaxCount: 4,
    userPlaylistMaxCount: 4,
    userPromptAnswerMaxLength: 200,
    workMaxCharacter: 60,
    snapchatToken:
      'eyJhbGciOiJIUzI1NiIsImtpZCI6IkNhbnZhc1MyU0hNQUNQcm9kIiwidHlwIjoiSldUIn0.eyJhdWQiOiJjYW52YXMtY2FudmFzYXBpIiwiaXNzIjoiY2FudmFzLXMyc3Rva2VuIiwibmJmIjoxNjk1MTIwMTE1LCJzdWIiOiJjNDJjMzM1NC1mMTc2LTQwMGItYjg4NC01MmMyY2FmYzk3Mzl-UFJPRFVDVElPTn43ZWFiMzE2NS1kNjYwLTQ4YjItYTJjMS1mZWU2MmExNzhhOTUifQ.4y51zb_RPqT1mBQRKQt4TR-AVmWDq9uvcPi9r9xLSZw',
    pixelId: '16b898ff-5c4d-4748-8ad7-1084b6b61a92',
    fbAccessToken:
      'EAAhsO9CmEB8BO5EqGgOakK066rVJ44nLSxcyeZAJYILEFhg5lX0Tuat212DBeGnW0r3KSFm87RE2ZCJYX90kwIs7yOUZB5iXLvZCImOOxIll5z5sFbX6yI3QSnKWAcuVNkp7mfG3ncaUebzRJLEzo56Q6NIE0XqoICIHpx16fesBkPqXKWFPYClCIxVguZAetYwZDZD',
    snapAppId: 'e41fe7bc-f5a2-426e-8027-51366a6b850e',
    devCycleKey: 'dvc_client_e3528fde_49dc_4e61_874f_526f91f3ee3a_e393b15',
  },
};

export default config;
