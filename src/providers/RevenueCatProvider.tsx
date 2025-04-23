import { createContext, useContext, useEffect } from 'react';
import Purchases, { PurchasesConfiguration } from 'react-native-purchases';
import { Platform } from 'react-native';

//TODO move these to .env
const REVENUECAT_API_KEY_IOS = 'appl_raexAegWvEmnCafEdqNmNjmxayn';
const REVENUECAT_API_KEY_ANDROID = 'goog_MNpAeHMKkAUIZxtGpLhtlVoHiuS';

const RevenueCatContext = createContext<typeof Purchases | null>(null);

export const useRevenueCat = () => useContext(RevenueCatContext);

export const RevenueCatProvider = ({ children, userId }) => {
  useEffect(() => {
    const apiKey =
      Platform.OS === 'ios'
        ? REVENUECAT_API_KEY_IOS
        : REVENUECAT_API_KEY_ANDROID;

    const configuration: PurchasesConfiguration = {
      apiKey,
      appUserID: userId,
    };

    Purchases.configure(configuration);

    // Debug logs in development
    if (__DEV__) {
      Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
    }
  }, [userId]);

  return (
    <RevenueCatContext.Provider value={Purchases}>
      {children}
    </RevenueCatContext.Provider>
  );
};
