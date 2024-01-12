import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  TnCScreen,
  MemeProfileScreen,
  CategoryTagsScreen,
  SpecificSeedsScreen,
  MemeTaggingScreen,
  ModerationScreen,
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
      <UGCScreenStack.Screen component={ModerationScreen} name="Moderation" />
      <UGCScreenStack.Screen
        component={MemeTaggingScreen}
        name="MemeTagging"
        options={{ gestureEnabled: false }}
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
