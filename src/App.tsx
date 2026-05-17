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
  const {
    isUpdatePending,
    downloadError,
    checkError,
    availableUpdate,
    currentlyRunning,
  } = Updates.useUpdates();

  useEffect(() => {
    console.warn(
      `[OTA] running: id=${
        currentlyRunning.updateId ?? 'embedded'
      } isEmbedded=${currentlyRunning.isEmbeddedLaunch} channel=${
        currentlyRunning.channel ?? 'none'
      } rv=${currentlyRunning.runtimeVersion ?? 'none'}`
    );
    crashlytics().setAttributes({
      ota_update_id: currentlyRunning.updateId ?? 'none',
      ota_is_embedded: String(currentlyRunning.isEmbeddedLaunch),
      ota_runtime_version: currentlyRunning.runtimeVersion ?? 'none',
      ota_channel: currentlyRunning.channel ?? 'none',
    });
  }, [currentlyRunning]);

  useEffect(() => {
    if (checkError) {
      console.error('[OTA] check error:', checkError.message);
      crashlytics().setAttribute('ota_check_error', checkError.message);
      crashlytics().recordError(
        Object.assign(checkError, { name: 'OTA_CheckError' })
      );
    }
  }, [checkError]);

  useEffect(() => {
    if (downloadError) {
      console.error(
        '[OTA] download error:',
        downloadError.message,
        'updateId:',
        availableUpdate?.updateId ?? 'none'
      );
      crashlytics().setAttribute('ota_download_error', downloadError.message);
      crashlytics().setAttribute(
        'ota_available_update_id',
        availableUpdate?.updateId ?? 'none'
      );
      crashlytics().recordError(
        Object.assign(downloadError, { name: 'OTA_DownloadError' })
      );
    }
  }, [downloadError, availableUpdate]);

  useEffect(() => {
    if (isUpdatePending) {
      console.warn('[OTA] update pending, reloading...');
      Updates.reloadAsync().catch((error) => {
        console.error('[OTA] reload error:', (error as Error).message);
        crashlytics().setAttribute(
          'ota_reload_error',
          (error as Error).message
        );
        crashlytics().recordError(error as Error);
      });
    }
  }, [isUpdatePending]);

  const onFetchUpdateAsync = async () => {
    try {
      const update = await Updates.checkForUpdateAsync();
      console.warn('[OTA] check result: isAvailable=', update.isAvailable);
      if (update.isAvailable) {
        console.warn('[OTA] fetching update...');
        await Updates.fetchUpdateAsync();
        console.warn('[OTA] fetch complete, reloading...');
        await Updates.reloadAsync();
      }
    } catch (error) {
      console.error('[OTA] fetch error:', (error as Error).message);
      crashlytics().setAttribute('ota_fetch_error', (error as Error).message);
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
