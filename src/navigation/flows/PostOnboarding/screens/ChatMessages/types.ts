import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';
import type { ChatRoom, Media, UserSentMessage } from '@types';

const ChatMessagesScreenRoutes = [
  'ChatMessagesList',
  'MessageMedia',
  'SelectedChatMessage',
] as const;
type ChatMessagesScreenRoute = typeof ChatMessagesScreenRoutes[number];

type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'ChatMessages'
>;

type ChatMessagesParams = Props['route']['params'];
type ChatMessagesScreenStackParamList = {
  ChatMessagesList: ChatMessagesParams;
  MessageMedia: { media: Media<'image'> | Media<'video'> };
  SelectedChatMessage: {
    chatRoomId: ChatRoom['chatRoomId'];
    coordinates: {
      pageX: number;
      pageY: number;
    };
    message: UserSentMessage;
    otherUserName: string;
    selfName: string;
  };
};

export type {
  ChatMessagesScreenRoute,
  ChatMessagesScreenRoutes,
  ChatMessagesScreenStackParamList,
  Props,
};
