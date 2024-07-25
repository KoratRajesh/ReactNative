import {
  AIChatScreen,
  IntroScreen,
  PersonaSelectionScreen,
  AIConsumedProductsScreen,
} from './screens';

import type { AIBotFlowStackParamList } from './types';
import { ReplyProvider } from '../../../ChatMessages/providers';
import { SelectedChatMessageScreen } from '../../../ChatMessages/screens';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import navigatorOptions from '@navigation/flows/navigatorOptions';
import { AnalyticsManager } from '@managers';

const AIBotStack = createNativeStackNavigator<AIBotFlowStackParamList>();

const AIBotFlow = () => {
  return (
    <ReplyProvider>
      <AIBotStack.Navigator
        initialRouteName="IntroScreen"
        screenOptions={navigatorOptions}
        screenListeners={{
          focus: () => {
            AnalyticsManager.startRecording();
          },
          blur: () => {
            AnalyticsManager.stopRecording();
          },
        }}
      >
        <AIBotStack.Screen component={IntroScreen} name="IntroScreen" />
        <AIBotStack.Screen
          component={PersonaSelectionScreen}
          name="PersonaSelectionScreen"
        />
        <AIBotStack.Screen component={AIChatScreen} name="AIChatScreen" />
        <AIBotStack.Screen
          component={AIConsumedProductsScreen}
          name="AIConsumedProducts"
        />

        <AIBotStack.Screen
          component={SelectedChatMessageScreen}
          name="SelectedChatMessage"
          options={{ presentation: 'transparentModal', animation: 'fade' }}
        />
      </AIBotStack.Navigator>
    </ReplyProvider>
  );
};

export default AIBotFlow;
