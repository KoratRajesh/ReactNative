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
      screenOptions={navigatorOptions}
    >
      <MonetizationFlowStack.Screen
        component={PricingScreen}
        name="Pricing"
        options={{
          animation: 'slide_from_bottom',
          // presentation: 'fullScreenModal',
          animationDuration: 300,
        }}
      />
    </MonetizationFlowStack.Navigator>
  );
};

export default MonetizationFlow;
