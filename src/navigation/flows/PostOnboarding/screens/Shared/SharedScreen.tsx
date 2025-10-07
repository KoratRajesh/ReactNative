import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { SingleMemeScreen } from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { SharedScreenStackParamList } from './types';
import { Platform } from 'react-native';

const SharedScreenStack =
  createNativeStackNavigator<SharedScreenStackParamList>();

const SharedScreen = () => {
  return (
    <SharedScreenStack.Navigator
      screenOptions={{
        ...navigatorOptions,
        animation:
          Platform.OS === 'android' ? 'fade_from_bottom' : 'slide_from_bottom',
      }}
    >
      <SharedScreenStack.Screen
        component={SingleMemeScreen}
        name="SingleMeme"
        options={{ animation: 'fade' }}
      />
    </SharedScreenStack.Navigator>
  );
};

export default SharedScreen;
