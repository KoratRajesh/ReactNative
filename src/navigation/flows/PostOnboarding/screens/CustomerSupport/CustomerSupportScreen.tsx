import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  CsFaqScreen,
  CsFaqAnswerScreen,
  ReportCSBugScreen,
  CsAdminMessagesScreen,
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { CsScreenStackParamList } from './types';

const CustomerSupportScreenStack =
  createNativeStackNavigator<CsScreenStackParamList>();

const CustomerSupportScreen = () => {
  return (
    <CustomerSupportScreenStack.Navigator
      initialRouteName="CsFaq"
      screenOptions={navigatorOptions}
    >
      <CustomerSupportScreenStack.Screen component={CsFaqScreen} name="CsFaq" />
      <CustomerSupportScreenStack.Screen
        component={ReportCSBugScreen}
        name="ReportCSBug"
      />
      <CustomerSupportScreenStack.Screen
        component={CsFaqAnswerScreen}
        name="CsFaqAnswer"
      />
      <CustomerSupportScreenStack.Screen
        component={CsAdminMessagesScreen}
        name="CsAdminMessages"
      />
    </CustomerSupportScreenStack.Navigator>
  );
};

export default CustomerSupportScreen;
