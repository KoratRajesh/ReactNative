import * as Updates from 'expo-updates';

import { AnalyticsManager, EventEnum } from '@managers';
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
      const update = await Updates.checkForUpdateAsync();
      console.log('>>update available', update.isAvailable);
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
      {/* <View
        style={{
          backgroundColor: colors.background.green,
          height: 400,
          width: 400,
        }}
      /> */}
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
