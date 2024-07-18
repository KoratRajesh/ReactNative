import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  FUEScreen,
  MultiAccBlockerScreen,
  OTPScreen,
  PhoneNumberScreen,
} from './screens';

import { OTPConfirmationProvider } from './providers';

import navigatorOptions from '../navigatorOptions';

import { LoginFlowStackParamList } from './types';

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
          component={MultiAccBlockerScreen}
          name="MultipleAccBlocker"
        />
        <LoginFlowStack.Screen
          component={PhoneNumberScreen}
          name="PhoneNumber"
        />
      </LoginFlowStack.Navigator>
    </OTPConfirmationProvider>
  );
};

export default LoginFlow;
