import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  UserProfileBookmarksScreen,
  // UserProfileEditScreen,
  UserProfileOverviewScreen,
  UserPurchaseCancelScreen,
  UserPurchaseDetailsScreen,
  UserPurchaseManageScreen,
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { UserProfileScreenStackParamList } from './types';
import { MediaPicker } from '@navigation/flows/Common';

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
        component={MediaPicker}
        name="UserProfileEdit"
        options={{ presentation: 'containedModal' }}
      />
      <UserProfileScreenStack.Screen
        component={UserProfileBookmarksScreen}
        name="UserProfileBookmarks"
        options={{ animation: 'slide_from_right' }}
      />

      <UserProfileScreenStack.Screen
        component={UserPurchaseDetailsScreen}
        name="UserPurchaseDetails"
        options={{ presentation: 'containedModal' }}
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
    </UserProfileScreenStack.Navigator>
  );
};

export default UserProfileScreen;
