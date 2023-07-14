import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  CreateHandleScreen,
  UserProfileBookmarksScreen,
  UserProfileDetailsScreen,
  UserProfileEditScreen,
  UserProfileOverviewScreen,
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { UserProfileScreenStackParamList } from './types';

const UserProfileScreenStack =
  createNativeStackNavigator<UserProfileScreenStackParamList>();

const UserProfileScreen = () => {
  return (
    <UserProfileScreenStack.Navigator
      initialRouteName="UserProfileOverview"
      screenOptions={navigatorOptions}
    >
      <UserProfileScreenStack.Screen
        component={UserProfileOverviewScreen}
        name="UserProfileOverview"
      />
      <UserProfileScreenStack.Screen
        component={UserProfileDetailsScreen}
        name="UserProfileDetails"
        options={{ presentation: 'transparentModal' }}
      />
      <UserProfileScreenStack.Screen
        component={UserProfileEditScreen}
        name="UserProfileEdit"
        options={{ presentation: 'containedModal' }}
      />
      <UserProfileScreenStack.Screen
        component={UserProfileBookmarksScreen}
        name="UserProfileBookmarks"
        options={{ presentation: 'containedModal' }}
      />
      <UserProfileScreenStack.Screen
        component={CreateHandleScreen}
        name="CreateHandle"
        options={{ animation: 'fade_from_bottom' }}
      />
    </UserProfileScreenStack.Navigator>
  );
};

export default UserProfileScreen;
