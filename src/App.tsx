import * as Updates from 'expo-updates';

import { colors, dimensions } from '@foundation';
import { useInit, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import React, { useEffect } from 'react';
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
import { primitiveStorage } from '@storage';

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
  useEffect(() => {
    const cachedData = primitiveStorage.getString('SWIPEABLE_MEMES_DATA');
    if (cachedData) {
      const cachedDataJson = JSON.parse(cachedData);
      if (
        Array.isArray(cachedDataJson?.list) &&
        cachedDataJson?.list?.findIndex(
          (item) => item?.bucket === 'exhaustion_with_enough_profiles'
        ) !== -1
      ) {
        primitiveStorage.delete('SWIPEABLE_MEMES_DATA');
        AnalyticsManager.logEvent({
          eventType: EventEnum.MEMES_IN_CACHE,
          eventName: 'cache deleted',
          properties: {
            cachedData,
          },
        });
      }
    }

    setTimeout(() => {
      const cachedData = primitiveStorage.getString('SWIPEABLE_MEMES_DATA');
      AnalyticsManager.logEvent({
        eventType: EventEnum.MEMES_IN_CACHE,
        eventName: 'app open',
        properties: {
          cachedData,
        },
      });
    }, 1000);
  }, []);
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
        autoPlay
        cacheComposition
        loop
        source={require('@lottie/meme-preference-results/flying-doge-circle.json')}
        style={{
          aspectRatio: 1,
          width: dimensions[50],
        }}
      />
    </SafeAreaView>
  );
};
