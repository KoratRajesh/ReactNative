import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  ChatMessagesListScreen,
  MessageMediaScreen,
  SelectedChatMessageScreen,
} from './screens';

import { ReplyProvider } from './providers';
import { ToastProvider } from '@providers';

import { Toast } from '@components';

import navigatorOptions from '../../../navigatorOptions';

import type { ChatMessagesScreenStackParamList, Props } from './types';

const ChatMessagesScreenStack =
  createNativeStackNavigator<ChatMessagesScreenStackParamList>();

const ChatMessagesScreen = ({ route }: Props) => {
  return (
    <ReplyProvider>
      <ToastProvider toastComponent={Toast}>
        <ChatMessagesScreenStack.Navigator
          initialRouteName="ChatMessagesList"
          screenOptions={navigatorOptions}
        >
          <ChatMessagesScreenStack.Screen
            component={ChatMessagesListScreen}
            initialParams={route.params}
            name="ChatMessagesList"
          />
          <ChatMessagesScreenStack.Screen
            component={MessageMediaScreen}
            name="MessageMedia"
          />
          <ChatMessagesScreenStack.Screen
            component={SelectedChatMessageScreen}
            name="SelectedChatMessage"
            options={{ presentation: 'transparentModal' }}
          />
        </ChatMessagesScreenStack.Navigator>
      </ToastProvider>
    </ReplyProvider>
  );
};

export default ChatMessagesScreen;
