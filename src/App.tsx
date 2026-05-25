import * as Updates from 'expo-updates';

import {
  LogBox,
  Platform,
  SafeAreaView,
  StatusBar,
  UIManager,
  View,
} from 'react-native';
import React, { useEffect } from 'react';
import { colors, dimensions } from '@foundation';

import AnimatedLottieView from 'lottie-react-native';
import DeepLinking from '@navigation/DeepLinking';
import { Navigator } from '@navigation';
import { Show } from '@components';
import crashlytics from '@react-native-firebase/crashlytics';
import { useInit } from '@hooks';

if (__DEV__) {
  import('../reactotron.config');
  LogBox.ignoreAllLogs();
}
const App = () => {
  const isInitComplete = useInit();

  const onFetchUpdateAsync = async () => {
    try {
      console.log('[OTA] updateId:', Updates.updateId);
      console.log('[OTA] runtimeVersion:', Updates.runtimeVersion);
      console.log('[OTA] channel:', Updates.channel);
      console.log('[OTA] isEmbeddedLaunch:', Updates.isEmbeddedLaunch);
      const update = await Updates.checkForUpdateAsync();
      console.log('[OTA] isAvailable:', update.isAvailable);
      if (update.isAvailable) {
        console.log('[OTA] Fetching...');
        const fetchResult = await Updates.fetchUpdateAsync();
        console.log('[OTA] isNew:', fetchResult.isNew);
        console.log('[OTA] Reloading...');
        await Updates.reloadAsync();
      }
    } catch (error) {
      console.log('[OTA] Error:', (error as Error)?.message ?? String(error));
      crashlytics().recordError(error as Error);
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
      <View
        style={{
          height: 200,
          width: 200,
          backgroundColor: colors.primary.yaleBlue,
        }}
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
