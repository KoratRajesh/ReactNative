import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PricingScreen } from './screens';

import { MonetizationFlowStackParamList } from './types';
import navigatorOptions from '@navigation/flows/navigatorOptions';

const MonetizationFlowStack =
  createNativeStackNavigator<MonetizationFlowStackParamList>();

const MonetizationFlow = () => {
  return (
    <MonetizationFlowStack.Navigator
      initialRouteName="Pricing"
      screenOptions={{ ...navigatorOptions, animation: 'fade' }}
    >
      <MonetizationFlowStack.Screen
        component={PricingScreen}
        name="Pricing"
        options={{
          animation: 'fade',
          animationDuration: 300,
        }}
      />
    </MonetizationFlowStack.Navigator>
  );
};

export default MonetizationFlow;
