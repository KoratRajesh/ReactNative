import * as MonetizationScreens from './screens';

import navigatorOptions from '@navigation/flows/navigatorOptions';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MonetizationFlowStackParamList } from './types';

const MonetizationFlowStack =
  createNativeStackNavigator<MonetizationFlowStackParamList>();

const MonetizationFlow = () => {
  return (
    <MonetizationFlowStack.Navigator
      initialRouteName="Pricing"
      screenOptions={{ ...navigatorOptions, animation: 'fade_from_bottom' }}
    >
      <MonetizationFlowStack.Screen
        component={MonetizationScreens.PricingScreen}
        name="Pricing"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 300,
          gestureEnabled: false,
        }}
      />
      <MonetizationFlowStack.Screen
        component={MonetizationScreens.ExhaustionOffers}
        name="ExhaustionOffers"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 300,
        }}
      />
      <MonetizationFlowStack.Screen
        component={MonetizationScreens.OffersScreen}
        name="OffersScreen"
        options={{
          animation: 'fade',
          animationDuration: 300,
        }}
      />
      <MonetizationFlowStack.Screen
        component={MonetizationScreens.ComboOfferScreen}
        name="ComboOfferScreen"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 300,
          gestureEnabled: false,
        }}
      />
      <MonetizationFlowStack.Screen
        component={MonetizationScreens.AIPlansScreen}
        name="AIPlansScreen"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 300,
          gestureEnabled: false,
        }}
      />
      <MonetizationFlowStack.Screen
        component={MonetizationScreens.AICallTemplate}
        name="AICallTemplateScreen"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 300,
          gestureEnabled: false,
        }}
      />
      <MonetizationFlowStack.Screen
        component={MonetizationScreens.TravelPassScreen}
        name="TravelPassScreen"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 300,
          gestureEnabled: false,
        }}
      />
      <MonetizationFlowStack.Screen
        component={MonetizationScreens.PremiumTiersScreen}
        name="PremiumTiers"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 300,
          gestureEnabled: false,
        }}
      />
      <MonetizationFlowStack.Screen
        component={MonetizationScreens.PremiumOffersScreen}
        name="PremiumOffers"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 300,
          gestureEnabled: false,
        }}
      />
      <MonetizationFlowStack.Screen
        component={MonetizationScreens.PremiumNudgeScreen}
        name="PremiumNudge"
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 300,
          gestureEnabled: false,
        }}
      />
    </MonetizationFlowStack.Navigator>
  );
};

export default MonetizationFlow;
