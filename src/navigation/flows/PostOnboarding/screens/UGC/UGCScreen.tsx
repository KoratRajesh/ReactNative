import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  CategoryTagsScreen,
  MemeProfileScreen,
  MemeTaggingScreen,
  ModerationScreen,
  ReTaggingScreen,
  SpecificSeedsScreen,
  TnCScreen,
  UgcActionsScreen,
  UgcFTUEScreen,
  UgcFaqScreen,
  UgcGuidelinesScreen,
  UgcMemePreviewScreen,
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
      <UGCScreenStack.Screen component={UgcActionsScreen} name="UgcActions" />
      <UGCScreenStack.Screen component={UgcFTUEScreen} name="UgcFTUE" />
      <UGCScreenStack.Screen component={UgcFaqScreen} name="UgcFaq" />
      <UGCScreenStack.Screen
        component={UgcMemePreviewScreen}
        name="UgcMemePreview"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 100,
          gestureDirection: 'vertical',
        }}
      />
      <UGCScreenStack.Screen
        component={UgcGuidelinesScreen}
        name="UgcGuidelines"
      />
      <UGCScreenStack.Screen
        component={MemeTaggingScreen}
        name="MemeTagging"
        options={{ gestureEnabled: false }}
      />
      <UGCScreenStack.Screen
        component={CategoryTagsScreen}
        name="CategoryTags"
      />
      <UGCScreenStack.Screen component={ReTaggingScreen} name="ReTagging" />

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
