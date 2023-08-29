import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  CSChatMessagesListScreen,
  MessageMediaScreen,
  NonCSChatMessagesListScreen,
  SelectedChatMessageScreen,
} from './screens';

import { ReplyProvider } from './providers';

import navigatorOptions from '../../../navigatorOptions';

import type { InternalChatMessagesScreenStackParamList } from './types';

const ChatMessagesScreenStack =
  createNativeStackNavigator<InternalChatMessagesScreenStackParamList>();

const ChatMessagesScreen = () => {
  return (
    <ReplyProvider>
      <ChatMessagesScreenStack.Navigator
        initialRouteName="NonCSChatMessagesList"
        screenOptions={navigatorOptions}
      >
        <ChatMessagesScreenStack.Screen
          component={CSChatMessagesListScreen}
          name="CSChatMessagesList"
        />
        <ChatMessagesScreenStack.Screen
          component={NonCSChatMessagesListScreen}
          name="NonCSChatMessagesList"
        />
        <ChatMessagesScreenStack.Screen
          component={MessageMediaScreen}
          name="MessageMedia"
        />
        <ChatMessagesScreenStack.Screen
          component={SelectedChatMessageScreen}
          name="SelectedChatMessage"
          options={{ presentation: 'transparentModal', animation: 'fade' }}
        />
      </ChatMessagesScreenStack.Navigator>
    </ReplyProvider>
  );
};

export default ChatMessagesScreen;
