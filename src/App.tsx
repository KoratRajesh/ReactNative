import * as Updates from 'expo-updates';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  AppState,
  LogBox,
  Platform,
  SafeAreaView,
  StatusBar,
  UIManager,
  View,
} from 'react-native';
import React, { useEffect, useRef } from 'react';
import { colors, dimensions } from '@foundation';

import AnimatedLottieView from 'lottie-react-native';
import DeepLinking from '@navigation/DeepLinking';
import FastImage from '@d11/react-native-fast-image';
import { Navigator } from '@navigation';
import { Show } from '@components';
import crashlytics from '@react-native-firebase/crashlytics';
import { queryClient } from '@providers';
import { primitiveStorage, MetaInfoStorageKeys } from '@storage';
import { useInit } from '@hooks';

if (__DEV__) {
  import('../reactotron.config');
  LogBox.ignoreAllLogs();
}
const IMAGE_CACHE_CLEAR_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours

const App = () => {
  const isInitComplete = useInit();
  const appStateRef = useRef(AppState.currentState);

  // Release unobserved query cache and FastImage memory cache when the app
  // moves to background. Reduces the chance of Hermes/libc SIGSEGV crashes
  // on low-memory devices caused by memory pressure during GC.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const wasBackground = appStateRef.current.match(/inactive|background/);

      // Clear unobserved query cache when moving to background
      if (
        appStateRef.current === 'active' &&
        nextState.match(/inactive|background/)
      ) {
        queryClient
          .getQueryCache()
          .getAll()
          .filter((q) => q.getObserversCount() === 0)
          .forEach((q) => queryClient.removeQueries({ queryKey: q.queryKey }));
      }

      // Clear FastImage memory cache once per day when app comes to foreground
      if (wasBackground && nextState === 'active') {
        const now = Date.now();
        const lastCleared =
          primitiveStorage.getNumber(
            MetaInfoStorageKeys.LastImageCacheClearTs
          ) ?? 0;
        if (now - lastCleared > IMAGE_CACHE_CLEAR_INTERVAL) {
          FastImage.clearMemoryCache();
          primitiveStorage.set(MetaInfoStorageKeys.LastImageCacheClearTs, now);
        }
      }

      appStateRef.current = nextState;
    });
    return () => subscription.remove();
  }, []);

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
    if (isInitComplete) {
      onFetchUpdateAsync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitComplete]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.common.white }}>
      <StatusBar
        translucent
        backgroundColor={colors.common.transparent}
        barStyle="dark-content"
      />
      <Show fallback={<HomePageLoadingView />} when={isInitComplete}>
        <DeepLinking>
          <Navigator />
        </DeepLinking>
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
