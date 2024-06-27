import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { IntroScreen, PersonaSelectionScreen } from './screens';

import type { AIBotFlowStackParamList } from './types';
import navigatorOptions from '@navigation/flows/navigatorOptions';

const AIBotStack = createNativeStackNavigator<AIBotFlowStackParamList>();

const AIBotFlow = () => {
  return (
    <AIBotStack.Navigator
      initialRouteName="IntroScreen"
      screenOptions={navigatorOptions}
    >
      <AIBotStack.Screen component={IntroScreen} name="IntroScreen" />
      <AIBotStack.Screen
        component={PersonaSelectionScreen}
        name="PersonaSelectionScreen"
      />
    </AIBotStack.Navigator>
  );
};

export default AIBotFlow;
