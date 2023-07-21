import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { SingleMemeScreen } from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { SharedScreenStackParamList } from './types';

const SharedScreenStack =
  createNativeStackNavigator<SharedScreenStackParamList>();

const SharedScreen = () => {
  return (
    <SharedScreenStack.Navigator screenOptions={navigatorOptions}>
      <SharedScreenStack.Screen
        component={SingleMemeScreen}
        name="SingleMeme"
      />
    </SharedScreenStack.Navigator>
  );
};

export default SharedScreen;
