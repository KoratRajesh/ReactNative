import * as SplashScreen from 'expo-splash-screen';
import * as Updates from 'expo-updates';

import { LogBox, StatusBar } from 'react-native';

import DeepLinking from '@navigation/DeepLinking';
import { Navigator } from '@navigation';
import { Show } from '@components';
import { colors } from '@foundation';
import React, { useEffect } from 'react';
import { useInit } from '@hooks';
import crashlytics from '@react-native-firebase/crashlytics';

// Keep the splash screen visible till we hide it...
SplashScreen.preventAutoHideAsync();

if (__DEV__) {
  import('../reactotron.config');

  LogBox.ignoreLogs([
    'Warning: findNodeHandle is deprecated in StrictMode.',
    'findNodeHandle is deprecated in StrictMode',
    'findHostInstance_DEPRECATED is deprecated in StrictMode',
    'Using UNSAFE_componentWillReceiveProps in strict mode is not recommended and may indicate bugs in your code',
    'Using UNSAFE_componentWillMount in strict mode is not recommended and may indicate bugs in your code',
    '`useBottomSheetDynamicSnapPoints` will be deprecated in the next major release! please use the new introduce prop `enableDynamicSizing`',
  ]);
}

const App = () => {
  const isInitComplete = useInit();
  const onFetchUpdateAsync = async () => {
    try {
      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        await Updates.fetchUpdateAsync();
        await Updates.reloadAsync();
      }
    } catch (error) {
      crashlytics().recordError(error);
    }
  };

  useEffect(() => { 
      onFetchUpdateAsync().then(() => {
        SplashScreen.hideAsync();
      });
  }, []);
  return (
    <>
      <StatusBar
        backgroundColor={colors.common.transparent}
        barStyle="dark-content"
      />
      <Show when={isInitComplete}>
        <DeepLinking>
          <Navigator />
        </DeepLinking>
      </Show>
    </>
  );
};

export default React.memo(App);
