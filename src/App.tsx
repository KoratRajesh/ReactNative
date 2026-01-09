import * as Updates from 'expo-updates';

import { colors } from '@foundation';
import { useInit, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import React, { useEffect, useState } from 'react';
import {
  LogBox,
  Platform,
  SafeAreaView,
  StatusBar,
  UIManager,
  View,
} from 'react-native';

import DeepLinking from '@navigation/DeepLinking';
import AnimatedLottieView from 'lottie-react-native';
// import { GrowthBookProvider } from '@growthbook/growthbook-react';
import { Show } from '@components';
import { Navigator } from '@navigation';
import crashlytics from '@react-native-firebase/crashlytics';
import LottieStorage from 'native/LottieStorage';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

// import growthbook from '@api/utils/GrowthBook';

if (__DEV__) {
  import('../reactotron.config');
  LogBox.ignoreAllLogs();
}
const App = () => {
  const isInitComplete = useInit();
  const { data: userData } = useUserDetailsQuery();

  const onFetchUpdateAsync = async () => {
    try {
      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        await Updates.fetchUpdateAsync();

        await Updates.reloadAsync();
      } else {
        !__DEV__ &&
          AnalyticsManager.logEvent({
            eventType: EventEnum.NoUpdateAvailable,
            eventName: 'no update found',
          });
      }
    } catch (error) {
      crashlytics().recordError(error);
    }
  };

  if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
  ) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
  useEffect(() => {
    // const initGrowthBook = async () => {
    //   growthbook.init({ streaming: true });
    //   growthbook.setAttributes({
    //     userId: userData?.userId?.toString() ?? '',
    //   });
    // };
    if (isInitComplete) {
      onFetchUpdateAsync();
      // initGrowthBook();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitComplete, userData?.userId]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.common.white }}>
      <StatusBar
        translucent
        backgroundColor={colors.common.transparent}
        barStyle="dark-content"
      />
      <Show fallback={<HomePageLoadingView />} when={isInitComplete}>
        {/* <GrowthBookProvider growthbook={growthbook}> */}
        <DeepLinking>
          <Navigator />
        </DeepLinking>
        {/* </GrowthBookProvider> */}
      </Show>
    </View>
  );
};

export default React.memo(App);

const HomePageLoadingView = () => {
  const lottieType =
    primitiveStorage.getString(MetaInfoStorageKeys.DynamicLottieSaveType) ?? '';
  const [hasSaved, setHasSaved] = useState<boolean>(false);
  useEffect(() => {
    LottieStorage.hasSavedLottie().then(setHasSaved);
  }, []);
  const showPremiumSplash = hasSaved && lottieType === 'premium';
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.background.arcticBlue,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AnimatedLottieView
        cacheComposition
        autoPlay={false}
        loop={false}
        progress={100}
        source={
          showPremiumSplash
            ? require('@lottie/common/premium-splash.json')
            : require('@lottie/common/splash-lottie.json')
        }
        style={{
          flex: 1,
        }}
      />
    </SafeAreaView>
  );
};
