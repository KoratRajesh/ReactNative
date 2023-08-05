import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PricingScreen } from './screens';

import { MonetizationFlowStackParamList } from './types';

const MonetizationFlowStack =
  createNativeStackNavigator<MonetizationFlowStackParamList>();

const MonetizationFlow = () => {
  return (
    <MonetizationFlowStack.Navigator
      initialRouteName="Pricing"
      screenOptions={{
        headerShown: false,
      }}
    >
      <MonetizationFlowStack.Screen component={PricingScreen} name="Pricing" />
    </MonetizationFlowStack.Navigator>
  );
};

export default MonetizationFlow;
