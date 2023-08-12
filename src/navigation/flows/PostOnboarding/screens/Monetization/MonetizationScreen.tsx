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
