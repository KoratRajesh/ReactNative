import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { CsFaqScreen, CsFaqAnswerScreen } from './screens';

import navigatorOptions from '../../../navigatorOptions';

import type { CsScreenStackParamList } from './types';

const CustomerSupportScreenStack =
  createNativeStackNavigator<CsScreenStackParamList>();

const CustomerSupportScreen = () => {
  return (
    <CustomerSupportScreenStack.Navigator screenOptions={navigatorOptions}>
      <CustomerSupportScreenStack.Screen component={CsFaqScreen} name="CsFaq" />
      <CustomerSupportScreenStack.Screen
        component={CsFaqAnswerScreen}
        name="CsFaqAnswer"
      />
    </CustomerSupportScreenStack.Navigator>
  );
};

export default CustomerSupportScreen;
