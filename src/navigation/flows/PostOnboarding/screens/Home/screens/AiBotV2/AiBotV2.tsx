import navigatorOptions from '@navigation/flows/navigatorOptions';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CallScreen from './CallScreen';
import ChatScreen from './ChatScreen';
import PersonaSelectionScreen from './PersonaSelectionScreen';
import SelectedMessage from './SelectedMessage';
import TestCallPageWrapper from './TestCallPage';
import type { AIBotV2StackParamList } from './types';
const AIBotV2Stack = createNativeStackNavigator<AIBotV2StackParamList>();

const AIBotFlow = () => {
  return (
    <AIBotV2Stack.Navigator
      initialRouteName="PersonaSelectionScreen"
      screenOptions={navigatorOptions}
    >
      <AIBotV2Stack.Screen
        component={PersonaSelectionScreen}
        name="PersonaSelectionScreen"
      />
      <AIBotV2Stack.Screen component={CallScreen} name="CallScreen" />
      <AIBotV2Stack.Screen component={ChatScreen} name="ChatScreen" />
      <AIBotV2Stack.Screen
        component={SelectedMessage}
        name="SelectedMessage"
        options={{
          presentation: 'transparentModal',
          animation: 'none',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <AIBotV2Stack.Screen
        component={TestCallPageWrapper}
        name="TestCallPage"
      />
    </AIBotV2Stack.Navigator>
  );
};

export default AIBotFlow;
