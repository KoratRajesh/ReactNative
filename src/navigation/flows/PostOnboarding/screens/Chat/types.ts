import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';
import type { ChatRoom, UserSentMessage } from '@types';

const ChatScreenRoutes = ['ChatMessages', 'SelectedChatMessage'] as const;
type ChatScreenRoute = typeof ChatScreenRoutes[number];

type Props = NativeStackScreenProps<PostOnboardingFlowStackParamList, 'Chat'>;

type ChatMessagesParams = Props['route']['params'];
type ChatScreenStackParamList = {
  ChatMessages: ChatMessagesParams;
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
  ChatScreenRoute,
  ChatScreenRoutes,
  ChatScreenStackParamList,
  Props,
};
