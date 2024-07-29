import { BlockUserMeta } from '@api/v1/users/block/types';
import { ReportFnProps } from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import type { DateStampMessage, Media, Message, UserSentMessage } from '@types';

const ChatMessagesScreenRoutes = [
  'CSChatMessagesList',
  'MessageMedia',
  'NonCSChatMessagesList',
  'SelectedChatMessage',
  'WebView',
] as const;
type ChatMessagesScreenRoute = typeof ChatMessagesScreenRoutes[number];

type InternalChatMessagesScreenStackParamList = {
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
    message: UserSentMessage;
    otherUserName: string;
    isAIBotChatroom?: boolean;
    onPressFeedback?: () => void;
    onReportProfile?: (data: ReportFnProps, meta?: BlockUserMeta) => void;
  };
  WebView: {
    url: string;
    successUrl?: string;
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
