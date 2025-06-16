import { createNativeStackNavigator } from '@react-navigation/native-stack';

import navigatorOptions from '../../../navigatorOptions';
import { CrushListScreen, InviteInstructionsScreen } from './screens';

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
      <InviteYourCrushStack.Screen
        component={CrushListScreen}
        name="CrushList"
      />
    </InviteYourCrushStack.Navigator>
  );
};

export default ChatMessagesScreen;
