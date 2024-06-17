import { AppState, Platform } from 'react-native';

import * as Crypto from 'expo-crypto';
import { Mixpanel } from 'mixpanel-react-native';
import * as RNUxcam from 'react-native-ux-cam';
import crashlytics from '@react-native-firebase/crashlytics';

import {
  AnalyticsUserProperties,
  AppsFlyerCampaignEnum,
  MixpanelProperties,
} from './types';
import { getDeviceKey, Logger } from '@utils';
import appsFlyer from 'react-native-appsflyer';
import Constants from 'expo-constants';
import { primitiveStorage, UserInfoStorageKeys } from '@storage';

import analytics from '@react-native-firebase/analytics';
import WebEngage from 'react-native-webengage';
import {
  getCurrentSessionId,
  setUserIdentifier,
} from '@embrace-io/react-native';
const MIXPANEL_TOKEN = '74cec2453219d83f7571786c090dbb8d';

const appsFlyerOptions: Record<string, string> =
  Constants.expoConfig?.extra?.appsFlyerOptions;
class AnalyticsManager {
  static mixpanel: Mixpanel;
  static webEngage: WebEngage;
  static sessionId: string;
  static dateTime = new Date();
  static eventCount = 0;
  static startedRecording = false;
  static deviceKey = '';
  static initialize = async () => {
    AnalyticsManager.mixpanel = new Mixpanel(MIXPANEL_TOKEN, true);
    AnalyticsManager.webEngage = new WebEngage();
    AnalyticsManager.mixpanel.init();
    AnalyticsManager.sessionId = Crypto.randomUUID();
    AnalyticsManager.mixpanel.setFlushOnBackground(true);
    AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        AnalyticsManager.checkSessionState();
      } else {
        this.dateTime = new Date();
      }
    });
    const { deviceKey } = await getDeviceKey();
    AnalyticsManager.deviceKey = deviceKey;
  };

  static registerUserProperties = async ({
    name,
    user_id,
  }: AnalyticsUserProperties) => {
    this.mixpanel.identify(user_id.toString());
    setUserIdentifier(user_id.toString());
    RNUxcam.default.setUserIdentity(user_id.toString());
    crashlytics().setUserId(user_id.toString());
    if (name) {
      this.mixpanel.registerSuperProperties({
        firstName: name,
      });
      this.webEngage.user.setFirstName(name);
      RNUxcam.default.setUserProperty('name', name);
      crashlytics().setAttributes({
        name,
        sessionURL: (await RNUxcam.default.urlForCurrentSession()) ?? '',
      });
    }
    this.webEngage.user.login(user_id.toString());
  };

  static logEvent = async ({
    eventType,
    eventName,
    properties,
  }: MixpanelProperties) => {
    const { deviceKey } = await getDeviceKey();
    let embraceSessionId = '';
    try {
      embraceSessionId = await getCurrentSessionId();
    } catch (e) {
      embraceSessionId = '';
    }
    let uxCamUrl;
    try {
      uxCamUrl = (await RNUxcam.default.urlForCurrentSession()) ?? '';
    } catch {
      uxCamUrl = '';
    }
    if (!uxCamUrl) {
      uxCamUrl = '';
    }
    const combinedProperties = {
      session_id: this.sessionId,
      sessionURL: uxCamUrl,
      device_key: deviceKey,
      deviceTimestamp: new Date().getTime(),
      embraceSessionId,
      ...properties,
    };
    this.mixpanel.track(`${eventType} : ${eventName}`, combinedProperties);
    if (this.eventCount % 5 == 0) {
      this.mixpanel.flush();
    }
  };

  static resetProperties = () => {
    this.mixpanel.reset();
  };

  static registerWebEngageNotificationOnClickCallback = ({
    onClick,
  }: {
    onClick: (data) => void;
  }) => {
    this.webEngage.push.onClick(function (notificationData) {
      onClick(notificationData);
    });
  };

  static registerScreen = (screenName: string) => {
    RNUxcam.default.tagScreenName(screenName);
  };

  static checkSessionState = () => {
    const currentDatetime = new Date();

    const differenceInMilliseconds = Math.abs(
      currentDatetime.getTime() - this.dateTime.getTime()
    );
    const differenceInSeconds = differenceInMilliseconds / 1000;
    if (differenceInSeconds > 2) {
      this.sessionId = Crypto.randomUUID();
      this.dateTime = new Date();
    }
  };

  static setInviteLink = (userId) => {
    appsFlyer.generateInviteLink(
      {
        brandDomain: appsFlyerOptions.brandDomain,
        channel: '',
        campaign: AppsFlyerCampaignEnum.ExternalMemeShare,
        customerID: userId.toString() ?? '0000',
      },
      async (link: string) => {
        primitiveStorage.set(UserInfoStorageKeys.MemeShareUrl, link);
      },
      async () => {
        Logger.error({
          error: new Error('Failed to share invite link'),
        });
      }
    );
  };

  static startRecording = () => {
    if (this.startedRecording) return;
    this.startedRecording = true;
    RNUxcam.default.optIntoSchematicRecordings(); // Add this line to enable iOS screen recordings
    const configuration: RNUxcam.UXCamConfiguration = {
      userAppKey: 'p7eufd3xbj3y4cf',
      enableAutomaticScreenNameTagging: false,
    };
    if (Platform.OS == 'ios') {
      RNUxcam.default.enableAdvancedGestureRecognizers(false);
    }
    RNUxcam.default.startWithConfiguration(configuration);
  };

  static stopRecording = () => {
    RNUxcam.default.stopSessionAndUploadData();
  };

  static setWebengageDeviceOptIn = (isNotificationEnabled: boolean) => {
    if (Platform.OS === 'android') {
      this.webEngage.user.setDevicePushOptIn(isNotificationEnabled);
    }
  };

  static registerAppsflyerEventForAttribution = (eventName: string) => {
    appsFlyer.logEvent(eventName, {});
  };

  static registerAdsEvent = (eventName: string) => {
    analytics().logEvent(eventName);
  };
}

export default AnalyticsManager;
