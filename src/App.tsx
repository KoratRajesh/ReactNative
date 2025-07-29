import * as Updates from 'expo-updates';

import growthbook from '@api/utils/GrowthBook';
import { Show } from '@components';
import { colors, dimensions } from '@foundation';
import { GrowthBookProvider } from '@growthbook/growthbook-react';
import { useInit, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Navigator } from '@navigation';
import DeepLinking from '@navigation/DeepLinking';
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
import AiPhotoPickerModule from '../modules/ai-photo-picker';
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
    const initGrowthBook = async () => {
      growthbook.init({ streaming: true });
      growthbook.setAttributes({
        userId: userData?.userId?.toString() ?? '',
      });
    };
    if (isInitComplete) {
      onFetchUpdateAsync();
      initGrowthBook();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitComplete, userData?.userId]);
  useEffect(() => {
    const test = async () => {
      const result = await AiPhotoPickerModule.getPhotos(testFile);
      console.log('>>result', result);
    };
    test();
  }, []);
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

const testFile =
  'file:///Users/aamir/Library/Developer/CoreSimulator/Devices/F1149A18-DC44-4E9E-942B-B0286C888350/data/Containers/Data/Application/AA2F0A66-3949-457D-8F92-96470B9A6D9F/Library/Caches/ImageManipulator/912BEEA3-EB35-4577-99D8-C440A21D7A81.jpg';
