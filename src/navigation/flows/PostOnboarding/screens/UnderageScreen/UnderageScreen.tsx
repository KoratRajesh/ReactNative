import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  IncognitoScreen,
  MatchPreferencesInitScreen,
  MatchPreferencesScreen,
  UnderageInitScreen,
  ProfessionScreen,
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { UnderageScreenStackParamList } from './types';

const UnderageScreenStack =
  createNativeStackNavigator<UnderageScreenStackParamList>();

const UnderageScreen = () => {
  return (
    <UnderageScreenStack.Navigator
      initialRouteName="UnderageInit"
      screenOptions={navigatorOptions}
    >
      <UnderageScreenStack.Screen
        component={ProfessionScreen}
        name="Profession"
        options={{ gestureEnabled: false }}
      />
      <UnderageScreenStack.Screen
        component={IncognitoScreen}
        name="Incognito"
      />
      <UnderageScreenStack.Screen
        component={MatchPreferencesInitScreen}
        name="MatchPreferencesInit"
      />
      <UnderageScreenStack.Screen
        component={MatchPreferencesScreen}
        name="MatchPreferences"
      />
      <UnderageScreenStack.Screen
        component={UnderageInitScreen}
        name="UnderageInit"
      />
    </UnderageScreenStack.Navigator>
  );
};

export default UnderageScreen;
