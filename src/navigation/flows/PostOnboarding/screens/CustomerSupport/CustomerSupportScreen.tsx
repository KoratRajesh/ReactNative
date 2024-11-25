import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  CsFaqScreen,
  CsFaqAnswerScreen,
  ReportCSBugScreen,
  CsAdminMessagesScreen,
  CSChatMessagesListScreen,
} from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { CsScreenStackParamList } from './types';
import { ReplyProvider } from '../ChatMessages/providers';

const CustomerSupportScreenStack =
  createNativeStackNavigator<CsScreenStackParamList>();

const CustomerSupportScreen = () => {
  return (
    <ReplyProvider>
      <CustomerSupportScreenStack.Navigator
        initialRouteName="CsFaq"
        screenOptions={navigatorOptions}
      >
        <CustomerSupportScreenStack.Screen
          component={CsFaqScreen}
          name="CsFaq"
        />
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
        <CustomerSupportScreenStack.Screen
          component={CSChatMessagesListScreen}
          name="CSChatMessages"
        />
      </CustomerSupportScreenStack.Navigator>
    </ReplyProvider>
  );
};

export default CustomerSupportScreen;
