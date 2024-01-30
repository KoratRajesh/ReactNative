import { createNativeStackNavigator } from '@react-navigation/native-stack';

import navigatorOptions from '../../../navigatorOptions';
import { InviteInstructionsScreen } from './screens';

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
        component={InviteInstructionsScreen}
        name="InviteInstructions"
      />
    </InviteYourCrushStack.Navigator>
  );
};

export default ChatMessagesScreen;
