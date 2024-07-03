import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AIChatScreen, IntroScreen, PersonaSelectionScreen } from './screens';

import type { AIBotFlowStackParamList } from './types';
import navigatorOptions from '@navigation/flows/navigatorOptions';
import { ReplyProvider } from '../../../ChatMessages/providers';

const AIBotStack = createNativeStackNavigator<AIBotFlowStackParamList>();

const AIBotFlow = () => {
  return (
    <ReplyProvider>
      <AIBotStack.Navigator
        initialRouteName="AIChatScreen"
        screenOptions={navigatorOptions}
      >
        <AIBotStack.Screen component={IntroScreen} name="IntroScreen" />
        <AIBotStack.Screen
          component={PersonaSelectionScreen}
          name="PersonaSelectionScreen"
        />
        <AIBotStack.Screen component={AIChatScreen} name="AIChatScreen" />
      </AIBotStack.Navigator>
    </ReplyProvider>
  );
};

export default AIBotFlow;
