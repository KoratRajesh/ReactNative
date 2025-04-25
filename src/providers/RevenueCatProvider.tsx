import { createContext, useCallback, useContext, useEffect } from 'react';
import Purchases, { PurchasesConfiguration } from 'react-native-purchases';
import { Platform } from 'react-native';
import { useUserDetailsQuery } from '@hooks';
import { getDeviceKey } from '@utils';

//TODO move these to .env
const REVENUECAT_API_KEY_IOS = 'appl_raexAegWvEmnCafEdqNmNjmxayn';
const REVENUECAT_API_KEY_ANDROID = 'goog_MNpAeHMKkAUIZxtGpLhtlVoHiuS';

const RevenueCatContext = createContext<typeof Purchases | null>(null);

export const useRevenueCat = () => useContext(RevenueCatContext);

export const RevenueCatProvider = ({ children, userId }) => {
  const { data: userData } = useUserDetailsQuery();
  const setupUserInfo = useCallback(async () => {
    const details: Record<string, string> = {};
    const deviceKey = await getDeviceKey();
    details['gender'] = userData?.gender || '';
    details['city'] = userData?.city || '';
    details['datingIntentions'] = userData?.datingIntentions || '';
    details['email'] = userData?.emailNotificationMeta?.altEmail || '';
    details['name'] = userData?.firstName || '';
    details['userId'] = userData?.userId?.toString() || '';
    details['occupationalStatus'] = userData?.occupationalStatus || '';
    details['deviceToken'] = deviceKey.deviceKey || '';
    details['isNewUser'] = deviceKey.isNewUser.toString() || '';
    Purchases.setAttributes(details);
    const apiKey =
      Platform.OS === 'ios'
        ? REVENUECAT_API_KEY_IOS
        : REVENUECAT_API_KEY_ANDROID;
    const configuration: PurchasesConfiguration = {
      apiKey,
      appUserID: userId,
    };
    Purchases.configure(configuration);
    if (__DEV__) {
      Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
    }
  }, [userId, userData]);
  useEffect(() => {
    setupUserInfo();
  }, [setupUserInfo]);
  return (
    <RevenueCatContext.Provider value={Purchases}>
      {children}
    </RevenueCatContext.Provider>
  );
};
