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
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { UserProfileScreenStackParamList } from './types';
import { Platform } from 'react-native';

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
        options={{
          animation: Platform.OS == 'android' ? 'default' : 'slide_from_right',
        }}
      />
      <UserProfileScreenStack.Screen
        component={IncognitoScreen}
        name="UserProfileIncognito"
      />
      <UserProfileScreenStack.Screen
        component={UserPurchaseDetailsScreen}
        name="UserPurchaseDetails"
        options={{
          animation: Platform.OS == 'android' ? 'default' : 'slide_from_right',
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
          animation: Platform.OS == 'android' ? 'default' : 'slide_from_right',
          presentation: 'containedModal',
        }}
      />
    </UserProfileScreenStack.Navigator>
  );
};

export default UserProfileScreen;
