import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  AddTagScreen,
  TnCScreen,
  SearchTagScreen,
  MemeProfileScreen,
} from './screens';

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
      <UGCScreenStack.Screen
        component={SearchTagScreen}
        name="SearchTag"
        options={{ animation: 'fade_from_bottom' }}
      />
      <UGCScreenStack.Screen
        component={MemeProfileScreen}
        name="MemeProfile"
        options={{ gestureEnabled: false }}
      />
    </UGCScreenStack.Navigator>
  );
};

export default UGCScreen;
