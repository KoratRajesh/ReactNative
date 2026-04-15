import * as Updates from 'expo-updates';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  Button,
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
import { promoCounter } from './otel';

if (__DEV__) {
  import('../reactotron.config');
  LogBox.ignoreAllLogs();
}
const App = () => {
  const isInitComplete = useInit();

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
      
      // --- OPEN TELEMETRY TEST ---
      if (__DEV__) {
        console.log("OTel: App initialization complete, sending startup metric...");
        promoCounter.add(1, { 
          'boot.status': 'success', 
          'device.platform': Platform.OS 
        });
      }
      // ---------------------------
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
        {!!__DEV__ && (
          <View style={{ position: 'absolute', bottom: 100, right: 20 }}>
             <Button 
               title="Test OTel" 
               onPress={() => {
                 console.log("OTel: Manual test button pressed!");
                 promoCounter.add(1, { "user.interaction": "manual_test" });
               }} 
             />
          </View>
        )}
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
