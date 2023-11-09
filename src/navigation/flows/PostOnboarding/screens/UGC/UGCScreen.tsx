import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  TnCScreen,
  MemeProfileScreen,
  CategoryTagsScreen,
  SpecificSeedsScreen,
  MemeTaggingScreen,
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { UGCScreenStackParamList } from './types';
import { Platform } from 'react-native';

const UGCScreenStack = createNativeStackNavigator<UGCScreenStackParamList>();

const UGCScreen = () => {
  return (
    <UGCScreenStack.Navigator
      initialRouteName="TnC"
      screenOptions={navigatorOptions}
    >
      <UGCScreenStack.Screen component={TnCScreen} name="TnC" />
      <UGCScreenStack.Screen
        component={MemeTaggingScreen}
        name="MemeTagging"
        options={{ gestureEnabled: Platform.OS == 'android' }}
      />
      <UGCScreenStack.Screen
        component={CategoryTagsScreen}
        name="CategoryTags"
      />

      <UGCScreenStack.Screen
        component={SpecificSeedsScreen}
        name="SpecificSeeds"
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
