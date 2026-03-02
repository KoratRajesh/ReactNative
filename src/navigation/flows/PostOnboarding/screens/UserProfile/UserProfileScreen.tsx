import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  IncognitoScreen,
  UserProfileBookmarksScreen,
  UserProfileEditScreen,
  UserProfileOverviewScreen,
  UserPurchaseCancelScreen,
  UserPurchaseDetailsScreen,
  UserPurchaseManageScreen,
  AddPromptsScreen,
  ProfileCompletionScreen,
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
        component={UserProfileEditScreen}
        name="UserProfileEdit"
        options={{ presentation: 'containedModal' }}
      />
      <UserProfileScreenStack.Screen
        component={UserProfileBookmarksScreen}
        name="UserProfileBookmarks"
        options={{ animation: 'slide_from_right' }}
      />
      <UserProfileScreenStack.Screen
        component={IncognitoScreen}
        name="UserProfileIncognito"
      />
      <UserProfileScreenStack.Screen
        component={UserPurchaseDetailsScreen}
        name="UserPurchaseDetails"
        options={{
          animation: 'slide_from_right',
        }}
      />
      <UserProfileScreenStack.Screen
        component={UserPurchaseManageScreen}
        name="UserPurchaseManage"
        options={{ presentation: 'containedModal' }}
      />
      <UserProfileScreenStack.Screen
        component={UserPurchaseCancelScreen}
        name="UserPurchaseCancel"
        options={{ presentation: 'containedModal' }}
      />
      <UserProfileScreenStack.Screen
        component={AddPromptsScreen}
        name="AddPrompts"
        options={{
          animation: 'slide_from_right',
          presentation: 'containedModal',
        }}
      />
      <UserProfileScreenStack.Screen
        component={ProfileCompletionScreen}
        name="ProfileCompletion"
      />
    </UserProfileScreenStack.Navigator>
  );
};

export default UserProfileScreen;
