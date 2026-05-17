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
  const { isUpdatePending } = Updates.useUpdates();

  // Apply a downloaded update as soon as it's ready, regardless of checkForUpdateAsync result.
  // In expo-updates 55.x, checkForUpdateAsync() returns isAvailable=false when the pending update
  // already matches the server version (CheckCompleteUnavailable), so we must track isUpdatePending directly.
  useEffect(() => {
    if (isUpdatePending) {
      Updates.reloadAsync().catch((error) => {
        crashlytics().recordError(error as Error);
      });
    }
  }, [isUpdatePending]);

  const onFetchUpdateAsync = async () => {
    try {
      const update = await Updates.checkForUpdateAsync();
      if (update.isAvailable) {
        await Updates.fetchUpdateAsync();
        // reloadAsync() will be triggered by the isUpdatePending effect above
      }
    } catch (error) {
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
          backgroundColor: colors.common.black,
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
