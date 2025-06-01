import * as SplashScreen from 'expo-splash-screen';
import * as Updates from 'expo-updates';

import { LogBox, Platform, StatusBar, UIManager } from 'react-native';

import DeepLinking from '@navigation/DeepLinking';
import { Navigator } from '@navigation';
import { Show } from '@components';
import { colors } from '@foundation';
import { useEffect } from 'react';
import { useInit } from '@hooks';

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
  const onFetchUpdateAsync = async () => {
    try {
      const update = await Updates.checkForUpdateAsync();

      if (update.isAvailable) {
        await Updates.fetchUpdateAsync();
        await Updates.reloadAsync();
      }
    } catch (error) {
      // You can also add an alert() to see the error message in case of an error when fetching updates.
      // alert(`Error fetching latest Expo update: ${error}`);
    }
  };
  const isInitComplete = useInit();

  if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
  ) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
  // Hide the splash screen after the initialization completes.
  useEffect(() => {
    if (isInitComplete) {
      onFetchUpdateAsync().then(() => {
        SplashScreen.hideAsync();
      });
    }
  }, [isInitComplete]);

  // const { refetch } = useUserDetailsQuery();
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

export default App;
