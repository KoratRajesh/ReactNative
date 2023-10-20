import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  AddTagScreen,
  TnCScreen,
  SearchTagScreen,
  MemeProfileScreen,
  CategoryTagsScreen,
  SpecificSeedsScreen,
  MemeTaggingScreen,
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { UGCScreenStackParamList } from './types';
import { UgcTagContextProvider } from './providers';

const UGCScreenStack = createNativeStackNavigator<UGCScreenStackParamList>();

const UGCScreen = () => {
  return (
    <UgcTagContextProvider>
      <UGCScreenStack.Navigator
        initialRouteName="TnC"
        screenOptions={navigatorOptions}
      >
        <UGCScreenStack.Screen component={TnCScreen} name="TnC" />

        <UGCScreenStack.Screen component={AddTagScreen} name="AddTag" />
        <UGCScreenStack.Screen
          component={MemeTaggingScreen}
          name="MemeTagging"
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
    </UgcTagContextProvider>
  );
};

export default UGCScreen;
