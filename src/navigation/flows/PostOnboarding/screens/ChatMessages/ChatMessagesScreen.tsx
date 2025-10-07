import {
  CommunityChatScreen,
  MediaCaptionScreen,
  MessageMediaScreen,
  NonCSChatMessagesListScreen,
  POVFullScreen,
  SelectedChatMessageScreen,
  CsAdminMessagesScreen,
  MatchProfileScreen,
} from './screens';
import type { InternalChatMessagesScreenStackParamList } from './types';
import { ReplyProvider } from './providers';
import { WebViewScreen } from '@navigation/flows';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import navigatorOptions from '../../../navigatorOptions';
import { Platform } from 'react-native';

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
          component={MediaCaptionScreen}
          name="MediaCaption"
        />
        <ChatMessagesScreenStack.Screen
          component={NonCSChatMessagesListScreen}
          name="NonCSChatMessagesList"
        />
        <ChatMessagesScreenStack.Screen
          component={MessageMediaScreen}
          name="MessageMedia"
          options={{
            animation:
              Platform.OS === 'android'
                ? 'fade_from_bottom'
                : 'slide_from_bottom',
          }}
        />
        <ChatMessagesScreenStack.Screen
          component={CsAdminMessagesScreen}
          name="CsAdminMessages"
        />
        <ChatMessagesScreenStack.Screen
          component={SelectedChatMessageScreen}
          name="SelectedChatMessage"
          options={{
            animation: 'fade',
            presentation: 'containedTransparentModal',
          }}
        />
        <ChatMessagesScreenStack.Screen
          component={WebViewScreen}
          name="WebView"
        />
        <ChatMessagesScreenStack.Screen
          component={POVFullScreen}
          name="POVFullScreen"
        />
        <ChatMessagesScreenStack.Screen
          component={CommunityChatScreen}
          name="CommunityChat"
        />
        <ChatMessagesScreenStack.Screen
          component={MatchProfileScreen}
          name="MatchProfile"
        />
      </ChatMessagesScreenStack.Navigator>
    </ReplyProvider>
  );
};

export default ChatMessagesScreen;
