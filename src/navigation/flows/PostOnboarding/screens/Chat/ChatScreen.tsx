import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ChatMessagesScreen, SelectedChatMessageScreen } from './screens';

import { ReplyProvider } from './providers';
import { ToastProvider } from '@providers';

import { Toast } from '@components';

import navigatorOptions from '../../../navigatorOptions';

import type { ChatScreenStackParamList, Props } from './types';

const ChatScreenStack = createNativeStackNavigator<ChatScreenStackParamList>();

const ChatScreen = ({ route }: Props) => {
  return (
    <ReplyProvider>
      <ToastProvider toastComponent={Toast}>
        <ChatScreenStack.Navigator
          initialRouteName="ChatMessages"
          screenOptions={navigatorOptions}
        >
          <ChatScreenStack.Screen
            component={ChatMessagesScreen}
            initialParams={route.params}
            name="ChatMessages"
          />
          <ChatScreenStack.Screen
            component={SelectedChatMessageScreen}
            name="SelectedChatMessage"
            options={{ presentation: 'transparentModal' }}
          />
        </ChatScreenStack.Navigator>
      </ToastProvider>
    </ReplyProvider>
  );
};

export default ChatScreen;
