import type {
  ChatRoom,
  DateStampMessage,
  Media,
  Message,
  UserSentMessage,
} from '@types';

const ChatMessagesScreenRoutes = [
  'CSChatMessagesList',
  'MessageMedia',
  'NonCSChatMessagesList',
  'SelectedChatMessage',
] as const;
type ChatMessagesScreenRoute = typeof ChatMessagesScreenRoutes[number];

type InternalChatMessagesScreenStackParamList = {
  CSChatMessagesList: undefined;
  MessageMedia: { media: Media<'image'> | Media<'video'> };
  NonCSChatMessagesList: {
    chatRoomId: ChatRoom['chatRoomId'];
    lastMessage?: Exclude<Message, DateStampMessage> | null;
  };
  SelectedChatMessage: {
    chatRoomId: ChatRoom['chatRoomId'];
    coordinates: {
      pageX: number;
      pageY: number;
    };
    message: UserSentMessage;
    otherUserName: string;
  };
};

/**
 * Making utility routes private (Media Preview, Selected Chat Messages Menu) which should
 * not be accessed via external navigation.
 */
type ChatMessagesScreenStackParamList = Pick<
  InternalChatMessagesScreenStackParamList,
  'CSChatMessagesList' | 'NonCSChatMessagesList'
>;

export type {
  ChatMessagesScreenRoute,
  ChatMessagesScreenRoutes,
  ChatMessagesScreenStackParamList,
  InternalChatMessagesScreenStackParamList,
};
