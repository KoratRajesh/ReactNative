import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AddTagScreen, TnCScreen } from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { UGCScreenStackParamList } from './types';

const UGCScreenStack = createNativeStackNavigator<UGCScreenStackParamList>();

const UGCScreen = () => {
  return (
    <UGCScreenStack.Navigator
      initialRouteName="TnC"
      screenOptions={navigatorOptions}
    >
      <UGCScreenStack.Screen component={TnCScreen} name="TnC" />
      <UGCScreenStack.Screen component={AddTagScreen} name="AddTag" />
    </UGCScreenStack.Navigator>
  );
};

export default UGCScreen;
