import * as Crypto from 'expo-crypto';
import * as RNUxcam from 'react-native-ux-cam';

import { Adjust, AdjustEvent } from 'react-native-adjust';
import {
  AnalyticsUserProperties,
  AppsFlyerCampaignEnum,
  MixpanelProperties,
} from './types';
import { AppState, Platform } from 'react-native';
import { StorageKeys, UserInfoStorageKeys, primitiveStorage } from '@storage';
import { checkInstalledApps, getDeviceKey } from '@utils';

import DeviceInfo from 'react-native-device-info';
import { Mixpanel } from 'mixpanel-react-native';
import WebEngage from 'react-native-webengage';
import analytics from '@react-native-firebase/analytics';
// import appsFlyer from 'react-native-appsflyer';
import crashlytics from '@react-native-firebase/crashlytics';
import { getOtelUserAttributes, otelLog, SeverityNumber } from '../otel';

const MIXPANEL_TOKEN = '74cec2453219d83f7571786c090dbb8d';

// const appsFlyerOptions: Record<string, string> =
//   Constants.expoConfig?.extra?.appsFlyerOptions;

class AnalyticsManager {
  static mixpanel: Mixpanel;
  static webEngage: WebEngage;
  static sessionId: string;
  static dateTime = new Date();
  static eventCount = 0;
  static mixPanelInitialised = false;
  static startedRecording = false;
  static deviceKey = '';
  static adjustInviteUrl = 'https://schmooze.go.link?adj_t=1kqbdl6e';
  static adjustURLMap = {
    [AppsFlyerCampaignEnum.ReferToWinInvite]: 'adj_label',
    [AppsFlyerCampaignEnum.ExternalMemeShare]: 'adj_label',
    [AppsFlyerCampaignEnum.ContactConnectionsInvite]: 'adj_label',
    [AppsFlyerCampaignEnum.CrushInvite]: 'adj_label',
    [AppsFlyerCampaignEnum.BffInvite]: 'adj_label',
  };

  static initializeMixpanel = async () => {
    if (!this.mixPanelInitialised) {
      AnalyticsManager.mixpanel = new Mixpanel(MIXPANEL_TOKEN, false);
      AnalyticsManager.mixpanel.init();
      this.mixPanelInitialised = true;
    }
  };
  static initialize = async () => {
    const isOnboardingCompleted = primitiveStorage.getBoolean(
      StorageKeys.IsOnboardingComplete
    );

    // const authToken = primitiveStorage.getString(StorageKeys.AuthToken);
    if (isOnboardingCompleted) {
      AnalyticsManager.mixpanel = new Mixpanel(MIXPANEL_TOKEN, false);
      AnalyticsManager.mixpanel.init();
      this.mixPanelInitialised = true;
    }
    AnalyticsManager.webEngage = new WebEngage();

    AnalyticsManager.sessionId = Crypto.randomUUID();
    if (AnalyticsManager.mixpanel) {
      Platform.OS === 'ios' &&
        AnalyticsManager.mixpanel.setFlushOnBackground(true);
    }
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
    if (this.mixpanel) {
      this.mixpanel.identify(user_id.toString());
    }
    RNUxcam.default.setUserIdentity(user_id.toString());
    crashlytics().setUserId(user_id.toString());
    const installedApps = await checkInstalledApps();
    if (this.mixpanel) {
      this.mixpanel.getPeople().set({
        installedApps: installedApps,
      });
    }
    DeviceInfo.getInstallerPackageName().then((installerPackageName) => {
      if (this.mixpanel) {
        this.mixpanel.getPeople().set({
          installerPackageName,
        });
      }
    });
    if (name) {
      if (this.mixpanel) {
        this.mixpanel.registerSuperProperties({
          firstName: name,
        });
      }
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
    return;
    const authToken = primitiveStorage.getString(StorageKeys.AuthToken);
    if (!authToken) return;
    const isOnboardingCompleted = primitiveStorage.getBoolean(
      StorageKeys.IsOnboardingComplete
    );
    if (!isOnboardingCompleted) return;
    const { deviceKey } = await getDeviceKey();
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
      ...properties,
    };
    this.mixpanel.track(`${eventType} : ${eventName}`, combinedProperties);
    if (this.eventCount % 5 == 0) {
      this.mixpanel.flush();
    }

    const otelAttributes: Record<string, string | number | boolean> = {
      'event.type': eventType,
      'event.name': eventName,
      ...getOtelUserAttributes(),
    };
    for (const [k, v] of Object.entries(combinedProperties)) {
      if (
        typeof v === 'string' ||
        typeof v === 'number' ||
        typeof v === 'boolean'
      ) {
        otelAttributes[k] = v;
      } else if (v !== null && v !== undefined) {
        otelAttributes[k] = JSON.stringify(v);
      }
    }
    otelLog(`${eventType} : ${eventName}`, SeverityNumber.INFO, otelAttributes);
  };

  static resetProperties = () => {
    if (this.mixpanel) {
      this.mixpanel.reset();
    }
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
    // const currentDatetime = new Date();

    // const differenceInMilliseconds = Math.abs(
    //   currentDatetime.getTime() - this.dateTime.getTime()
    // );
    // const differenceInSeconds = differenceInMilliseconds / 1000;
    // if (differenceInSeconds > 2) {
    this.sessionId = Crypto.randomUUID();
    this.dateTime = new Date();
    // }
  };

  static setInviteLink = (referrerId: string) => {
    const inviteLink = AnalyticsManager.generateAdjustInviteLink(
      `rid_${referrerId}`,
      AppsFlyerCampaignEnum.ExternalMemeShare
    );
    primitiveStorage.set(UserInfoStorageKeys.MemeShareUrl, inviteLink);
    // appsFlyer.generateInviteLink(
    //   {
    //     brandDomain: appsFlyerOptions.brandDomain,
    //     channel: '',
    //     campaign: AppsFlyerCampaignEnum.ExternalMemeShare,
    //     customerID: userId.toString() ?? '0000',
    //   },
    //   async (link: string) => {
    //     primitiveStorage.set(UserInfoStorageKeys.MemeShareUrl, link);
    //   },
    //   async () => {
    //     Logger.error({
    //       error: new Error('Failed to share invite link'),
    //     });
    //   }
    // );
  };

  static startRecording = () => {
    return;
    // if (this.startedRecording) return;
    this.startedRecording = true;
    RNUxcam.default.optIntoSchematicRecordings(); // Add this line to enable iOS screen recordings
    const configuration: RNUxcam.Configuration = {
      userAppKey: 'p7eufd3xbj3y4cf',
      enableAutomaticScreenNameTagging: false,
    };
    if (Platform.OS == 'ios') {
      configuration.enableAdvancedGestureRecognition = false;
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
    return eventName;
    // appsFlyer.logEvent(eventName, {});
  };

  static registerAdsEvent = (eventName: string) => {
    eventName = eventName.replaceAll('-', '_');
    analytics().logEvent(eventName);
  };

  static generateAdjustInviteLink = (label: string, campaign: string) => {
    return `${this.adjustInviteUrl}&adj_campaign=${campaign}&adj_label=${label}`;
  };

  static sendAppEventToAdjust = (
    eventName: AdjustEventTokenEnum,
    properties?: Record<string, string | number>
  ) => {
    const eventNameToTokenMap = {
      [AdjustEventTokenEnum.TenMemeSwipes]: 't6e0l9',
      [AdjustEventTokenEnum.DeletedAccount]: 'y4sd7v',
      [AdjustEventTokenEnum.FemaleUser]: 'lr7fe1',
      [AdjustEventTokenEnum.FirstMatchReaction]: '7qjn44',
      [AdjustEventTokenEnum.FirstMatchSchmoozed]: '4bkzu1',
      [AdjustEventTokenEnum.FirstMemeSwipe]: 'ymun22',
      [AdjustEventTokenEnum.FirstPurchase]: '1mbe0u',
      [AdjustEventTokenEnum.FirstSuccessfulMatch]: 'g4w3oi',
      [AdjustEventTokenEnum.LocationGranted]: 'jzt1tu',
      [AdjustEventTokenEnum.LoginInitiated]: 'wzjotw',
      [AdjustEventTokenEnum.LoginSuccessful]: 'o3cico',
      [AdjustEventTokenEnum.MaleUser]: 'w511bp',
      [AdjustEventTokenEnum.NewUser]: '664e6j',
      [AdjustEventTokenEnum.OldUser]: 'rgplcu',
      [AdjustEventTokenEnum.OnboardingCompleted]: 'a6u2pv',
      [AdjustEventTokenEnum.RepeatPurchase]: 'l2xv4y',
      [AdjustEventTokenEnum.UnderageUser]: 'aycdjj',
      [AdjustEventTokenEnum.UserVerified]: 'seiac8',
      [AdjustEventTokenEnum.FirstTimeInstall]: 'fncr70',
      [AdjustEventTokenEnum.NewUserCreated]: 'eji5qf',
      [AdjustEventTokenEnum.OldUserLoggedIn]: 'ee1cmg',
      [AdjustEventTokenEnum.InviteFriendsInviteSent]: 'n6172a',
      [AdjustEventTokenEnum.InviteFriendsNewUserSignup]: 'h3lfen',
      [AdjustEventTokenEnum.MatchSuccessMale]: 'f9fdoi',
      [AdjustEventTokenEnum.MatchSuccessFemale]: 'k84ips',
      [AdjustEventTokenEnum.MatchReactedMale]: 'k2w0dv',
      [AdjustEventTokenEnum.MatchReactedFemale]: 'qfpy9p',
      [AdjustEventTokenEnum.FirstMemeSwipeMale]: '2wkirm',
      [AdjustEventTokenEnum.FirstMemeSwipeFemale]: 'uxryq1',
      [AdjustEventTokenEnum.AppInstalled]: '5dmrcg',
      [AdjustEventTokenEnum.MaleUserSignedUp]: 'g5jcfe',
      [AdjustEventTokenEnum.FemaleUserSignedUp]: '6ev89a',
      [AdjustEventTokenEnum.Purchase]: '7byeuo',
    };
    const event = new AdjustEvent(eventNameToTokenMap[eventName]);
    if (properties) {
      Object.entries(properties).forEach(([key, value]) => {
        event.addPartnerParameter(key, value.toString());
      });
    }
    if (properties?.revenue) {
      event.setRevenue(Number(properties.revenue), 'INR');
    }

    Adjust.trackEvent(event);
  };
}

export enum AdjustEventTokenEnum {
  TenMemeSwipes = '10 Meme Swipes',
  DeletedAccount = 'Deleted Account',
  FemaleUser = 'Female User',
  FirstMatchReaction = 'First Match Reaction',
  FirstMatchSchmoozed = 'First Match Schmoozed',
  FirstMemeSwipe = 'First Meme Swipe',
  FirstPurchase = 'First Purchase',
  FirstSuccessfulMatch = 'First Successful Match',
  LocationGranted = 'Location Granted',
  LoginInitiated = 'Login Initiated',
  LoginSuccessful = 'Login Successful',
  MaleUser = 'Male User',
  NewUser = 'New User',
  OldUser = 'Old User',
  OnboardingCompleted = 'Onboarding Completed',
  RepeatPurchase = 'Repeat Purchase',
  UnderageUser = 'Underage User',
  UserVerified = 'User Verified',
  FirstTimeInstall = 'First Time Install',
  AppInstalled = 'App Installed',
  NewUserCreated = 'New User Created',
  OldUserLoggedIn = 'Old User Logged In',
  InviteFriendsInviteSent = 'Invite Friends - Invite Sent',
  InviteFriendsNewUserSignup = 'Invite Friends - New User Signup',
  MatchSuccessMale = 'Match Success - Male',
  MatchSuccessFemale = 'Match Success - Female',
  MatchReactedMale = 'Match Reacted - Male',
  MatchReactedFemale = 'Match Reacted - Female',
  FirstMemeSwipeMale = 'First Meme Swipe - Male',
  FirstMemeSwipeFemale = 'First Meme Swipe - Female',
  MaleUserSignedUp = 'Male User Signed Up',
  FemaleUserSignedUp = 'Female User Signed Up',
  Purchase = 'Purchase',
}

export default AnalyticsManager;
