import { useEffect } from 'react';
import { LogBox, StatusBar } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { Navigator } from '@navigation';
import { Show } from '@components';

import { useInit } from '@hooks';

import { colors } from '@foundation';

import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import { migrations, schema, Message, Chatroom } from '@db';

// import DeepLinking from '@navigation/DeepLinking';
// import Heythere from './Heythere/Heythere';
// import { tiles } from './Heythere/data';
// import Tile from './Heythere/Tile';
import DeepLinking from '@navigation/DeepLinking';
// import Heythere from './Heythere/Heythere';
// import Tile from './Heythere/Tile';
// import { tiles } from './Heythere/data';

// import { endAppStartup } from 'react-native-embrace';

// Keep the splash screen visible till we hide it...
SplashScreen.preventAutoHideAsync();

if (__DEV__) {
  import('../reactotron.config').then(() =>
    console.log('Reactotron Configured')
  );

  LogBox.ignoreLogs([
    'Warning: findNodeHandle is deprecated in StrictMode.',
    'findNodeHandle is deprecated in StrictMode',
    'findHostInstance_DEPRECATED is deprecated in StrictMode',
    'Using UNSAFE_componentWillReceiveProps in strict mode is not recommended and may indicate bugs in your code',
    'Using UNSAFE_componentWillMount in strict mode is not recommended and may indicate bugs in your code',
  ]);
}

const adapter = new SQLiteAdapter({
  schema,
  // (You might want to comment it out for development purposes -- see Migrations documentation)
  migrations,
  // (optional database name or file system path)
  // dbName: 'myapp',
  // (recommended option, should work flawlessly out of the box on iOS. On Android,
  // additional installation steps have to be taken - disable if you run into issues...)
  jsi: true /* Platform.OS === 'ios' */,
  // (optional, but you should implement this method)
  onSetUpError: (error) => {
    console.log('database failed to load', error);
    // Database failed to load -- offer the user to reload the app or log out
  },
});

// Then, make a Watermelon database from it!
new Database({
  adapter,
  modelClasses: [
    Message,
    Chatroom,
    // Post, // ⬅️ You'll add Models to Watermelon here
  ],
});

const App = () => {
  const isInitComplete = useInit();

  // Hide the splash screen after the initialization completes.
  useEffect(() => {
    if (isInitComplete) {
      SplashScreen.hideAsync();

      // endAppStartup();
    }
  }, [isInitComplete]);

  // const { refetch } = useUserDetailsQuery();

  return (
    <>
      <StatusBar backgroundColor={colors.transparent} barStyle="dark-content" />
      {/* <Heythere>
        {tiles.map((tile, index) => (
          <Tile
            key={tile.id + '-' + index}
            id={tile.id + '-' + index}
            uri={tile.uri}
            onLongPress={() => true}
          />
        ))}
      </Heythere> */}
      <Show when={isInitComplete}>
        <DeepLinking>
          <Navigator />
        </DeepLinking>
      </Show>
    </>
  );
};

export default App;
