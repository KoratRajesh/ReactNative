import type { DateStampMessage, Media, Message, UserSentMessage } from '@types';

import { IPov } from '@api/v3/matches/types';

const ChatMessagesScreenRoutes = [
  'CSChatMessagesList',
  'MessageMedia',
  'NonCSChatMessagesList',
  'SelectedChatMessage',
  'WebView',
  'POVFullScreen',
] as const;
type ChatMessagesScreenRoute = typeof ChatMessagesScreenRoutes[number];

type InternalChatMessagesScreenStackParamList = {
  CommunityChat: {
    chatroomId: string;
    chatroomIdentifier: string;
    openVerificationSheet: boolean;
    initialMessageId?: string;
  };
  MediaCaption: { localImage: string; onSubmitCaption: (text: string) => void };
  CSChatMessagesList: undefined;
  MessageMedia: { media: Media<'image'> | Media<'video'> };
  NonCSChatMessagesList: {
    chatRoomId: string;
    lastMessage?: Exclude<Message, DateStampMessage> | null;
    fromSchmoozedYou?: boolean;
  };
  SelectedChatMessage: {
    chatRoomId: string;
    coordinates: {
      pageX: number;
      pageY: number;
    };
    height: number;
    message: UserSentMessage;
    otherUserName: string;
    isAIBotChatroom?: boolean;
    chatroomIdentifier?: string;
    onPressFeedback?: () => void;
    onReportProfile?: (mesasgeId: string) => void;
    isCommunityChat?: boolean;
  };
  WebView: {
    url: string;
    successUrl?: string;
  };
  POVFullScreen: {
    data: IPov[];
    matchProfilePhoto: string;
    version: number;
    initialIndex: number;
    humorPercentage: string;
    povMessageId: string;
    replyEnabled: boolean;
    chatroomId: string;
  };
};

/**
 * Making utility routes private (Media Preview, Selected Chat Messages Menu) which should
 * not be accessed via external navigation.
 */
type ChatMessagesScreenStackParamList = Pick<
  InternalChatMessagesScreenStackParamList,
  | 'CSChatMessagesList'
  | 'NonCSChatMessagesList'
  | 'POVFullScreen'
  | 'CommunityChat'
  | 'MediaCaption'
>;

export type {
  ChatMessagesScreenRoute,
  ChatMessagesScreenRoutes,
  ChatMessagesScreenStackParamList,
  InternalChatMessagesScreenStackParamList,
};
