import { createNativeStackNavigator } from '@react-navigation/native-stack';

import navigatorOptions from '../../../navigatorOptions';
import InviteInstructions from './screens/InviteInstructions/InviteInstructions';

import type { InviteYourCrushStackParamList } from './types';

const InviteYourCrushStack =
  createNativeStackNavigator<InviteYourCrushStackParamList>();

const ChatMessagesScreen = () => {
  return (
    <InviteYourCrushStack.Navigator
      initialRouteName="InviteInstructions"
      screenOptions={navigatorOptions}
    >
      <InviteYourCrushStack.Screen
        component={InviteInstructions}
        name="InviteInstructions"
      />
    </InviteYourCrushStack.Navigator>
  );
};

export default ChatMessagesScreen;
