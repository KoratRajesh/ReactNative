import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { IncognitoScreen, UnderageInitScreen } from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { UnderageScreenStackParamList } from './types';

const UnderageScreenStack =
  createNativeStackNavigator<UnderageScreenStackParamList>();

const UnderageScreen = () => {
  return (
    <UnderageScreenStack.Navigator
      initialRouteName="Incognito"
      screenOptions={navigatorOptions}
    >
      <UnderageScreenStack.Screen
        component={UnderageInitScreen}
        name="UnderageInit"
      />
      <UnderageScreenStack.Screen
        component={IncognitoScreen}
        name="Incognito"
      />
    </UnderageScreenStack.Navigator>
  );
};

export default UnderageScreen;
