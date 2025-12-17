import {
  FUEScreen,
  MultiAccBlockerScreen,
  OTPScreen,
  PhoneNumberScreen,
  UnderageBlockerScreen,
} from './screens';

import { LoginFlowStackParamList } from './types';
import { OTPConfirmationProvider } from './providers';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import navigatorOptions from '../navigatorOptions';
import { WebViewScreen } from '../Common';

const LoginFlowStack = createNativeStackNavigator<LoginFlowStackParamList>();

const LoginFlow = () => {
  return (
    <OTPConfirmationProvider>
      <LoginFlowStack.Navigator
        initialRouteName="FUE"
        screenOptions={navigatorOptions}
      >
        <LoginFlowStack.Screen component={FUEScreen} name="FUE" />
        <LoginFlowStack.Screen component={OTPScreen} name="OTP" />
        <LoginFlowStack.Screen
          component={UnderageBlockerScreen}
          name="UnderAgeBlocker"
        />
        <LoginFlowStack.Screen
          component={MultiAccBlockerScreen}
          name="MultipleAccBlocker"
        />
        <LoginFlowStack.Screen
          component={PhoneNumberScreen}
          name="PhoneNumber"
        />
        <LoginFlowStack.Screen component={WebViewScreen} name="WebView" />
      </LoginFlowStack.Navigator>
    </OTPConfirmationProvider>
  );
};

export default LoginFlow;
