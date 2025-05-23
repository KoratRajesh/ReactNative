import * as Updates from 'expo-updates';

import { ActivityIndicator, LogBox, StatusBar, View } from 'react-native';

import DeepLinking from '@navigation/DeepLinking';
import { Navigator } from '@navigation';
import { Show } from '@components';
import { colors } from '@foundation';
import { useEffect } from 'react';
import { useInit } from '@hooks';

if (__DEV__) {
  import('../reactotron.config');
  LogBox.ignoreAllLogs();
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

  // Hide the splash screen after the initialization completes.
  useEffect(() => {
    if (isInitComplete) {
      onFetchUpdateAsync().then(() => {
        // SplashScreen.hideAsync();
      });
    }
  }, [isInitComplete]);

  // const { refetch } = useUserDetailsQuery();
  return (
    <View style={{ flex: 1, backgroundColor: colors.common.white }}>
      <StatusBar
        translucent
        backgroundColor={colors.common.transparent}
        barStyle="dark-content"
      />
      <Show
        when={isInitComplete}
        fallback={
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.common.white,
            }}
          >
            <ActivityIndicator size="large" />
          </View>
        }
      >
        <DeepLinking>
          <Navigator />
        </DeepLinking>
      </Show>
    </View>
  );
};

export default App;
