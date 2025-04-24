import { createContext, useContext, useEffect } from 'react';
import Purchases, { PurchasesConfiguration } from 'react-native-purchases';
import { Platform } from 'react-native';
import { primitiveStorage } from '@storage';

//TODO move these to .env
const REVENUECAT_API_KEY_IOS = 'appl_raexAegWvEmnCafEdqNmNjmxayn';
const REVENUECAT_API_KEY_ANDROID = 'goog_MNpAeHMKkAUIZxtGpLhtlVoHiuS';

const RevenueCatContext = createContext<typeof Purchases | null>(null);

export const useRevenueCat = () => useContext(RevenueCatContext);

export const RevenueCatProvider = ({ children, userId }) => {
  // const getOfferings = async () => {
  //   const offerings = await Purchases.getOfferings();
  //   console.log('offerings', JSON.stringify(offerings));
  // };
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
    const keys = primitiveStorage.getAllKeys();
    const details: Record<string, string> = {};

    if (keys.length) {
      keys.forEach((key) => {
        let value: string | number | undefined =
          primitiveStorage.getString(key);
        if (!value) {
          value = primitiveStorage.getNumber(key);
        }
        if (value) {
          details[key] = value.toString();
        }
      });
      Purchases.setAttributes(details);
    }
    // getOfferings();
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
