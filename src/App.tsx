import * as Updates from 'expo-updates';

import growthbook from '@api/utils/GrowthBook';
import { Show } from '@components';
import { colors, dimensions } from '@foundation';
import { GrowthBookProvider } from '@growthbook/growthbook-react';
import { useInit, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Navigator } from '@navigation';
import DeepLinking from '@navigation/DeepLinking';
import { navigate } from '@navigation/NavigationService';
import crashlytics from '@react-native-firebase/crashlytics';
import AnimatedLottieView from 'lottie-react-native';
import React, { useEffect } from 'react';
import {
  LogBox,
  Platform,
  SafeAreaView,
  StatusBar,
  UIManager,
  View,
} from 'react-native';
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
    if (isInitComplete) {
      onFetchUpdateAsync();

      growthbook.init({ streaming: true });
      for (const [key, value] of Object.entries(userData ?? {})) {
        growthbook.setAttributes({
          [key]: value?.toString() ?? '',
        });
      }
    }
  }, [isInitComplete, userData]);

  // Navigate to AiPhotoPickerInstructions screen on app start
  useEffect(() => {
    if (isInitComplete) {
      // Add a small delay to ensure navigation is ready
      const timer = setTimeout(() => {
        navigate('AiPhotoPickerInstructions', {
          referenceImage:
            '/data/user/0/com.schmoozeapps.schmooze/cache/mrousavy1363748914733338298.jpg',
        });
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isInitComplete]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.common.white }}>
      <StatusBar
        translucent
        backgroundColor={colors.common.transparent}
        barStyle="dark-content"
      />
      <Show fallback={<HomePageLoadingView />} when={isInitComplete}>
        <GrowthBookProvider growthbook={growthbook}>
          <DeepLinking>
            <Navigator />
          </DeepLinking>
        </GrowthBookProvider>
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
        loop
        cacheComposition={false}
        source={require('@lottie/meme-preference-results/flying-doge-circle.json')}
        style={{
          aspectRatio: 1,
          width: dimensions[50],
        }}
      />
    </SafeAreaView>
  );
};
