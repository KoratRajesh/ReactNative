import type {
  ChatRoom,
  CsNotifMessage,
  DateStampMessage,
  MatchActionType,
  Media,
  Message,
  UserSentMessage,
} from '@types';

import { AIHelperCallbackEnum } from './screens/SelectedChatMessage/components/ReportMenuOption/types';
import { IPov } from '@api/v3/matches/types';
import { ReadReceiptOption } from './screens/NonCSChatMessagesList/components/Message/types';

const ChatMessagesScreenRoutes = [
  'MessageMedia',
  'NonCSChatMessagesList',
  'SelectedChatMessage',
  'WebView',
  'POVFullScreen',
  'MatchProfile',
] as const;
type ChatMessagesScreenRoute = typeof ChatMessagesScreenRoutes[number];

type InternalChatMessagesScreenStackParamList = {
  CommunityChat: {
    chatroomId: string;
    chatroomIdentifier: string;
    openVerificationSheet: boolean;
    initialMessageId?: string;
  };
  CsAdminMessages: {
    messageList: CsNotifMessage[];
    showMailBlocker?: boolean;
  };
  MediaCaption: {
    localImage: string;
    localImages?: string[];
    isViewOnce?: boolean;
    viewOnceEnabled?: boolean;
    onSubmitCaption: (
      _imagePath: string | string[],
      text: string | string[],
      isViewOnce: boolean
    ) => void;
  };
  MessageMedia: {
    media: Media<'image'> | Media<'video'> | Media<'image/b64'>;
    mediaList?: Media[];
    initialIndex?: number;
    postId?: number;
  };
  NonCSChatMessagesList: {
    chatRoomId: string;
    lastMessage?: Exclude<Message, DateStampMessage> | null;
    fromSchmoozedYou?: boolean;
    createdOn?: number;
    usermatchType?: MatchActionType;
    openSchmoozeAI?: boolean;
    selectedTab?: number;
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
    enableNewLongPressUi?: boolean;
    _aiHelperCallback?: (type: AIHelperCallbackEnum, messageId: string) => void;
    readReceiptOption?: ReadReceiptOption;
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
  MatchProfile: {
    chatRoomId: ChatRoom['chatRoomId'];
    userId: number;
    from?: string;
    onChatIdeaPress?: () => void;
  };
};

/**
 * Making utility routes private (Media Preview, Selected Chat Messages Menu) which should
 * not be accessed via external navigation.
 */
type ChatMessagesScreenStackParamList = Pick<
  InternalChatMessagesScreenStackParamList,
  | 'NonCSChatMessagesList'
  | 'POVFullScreen'
  | 'CommunityChat'
  | 'MediaCaption'
  | 'MessageMedia'
  | 'CsAdminMessages'
>;

export type {
  ChatMessagesScreenRoute,
  ChatMessagesScreenRoutes,
  ChatMessagesScreenStackParamList,
  InternalChatMessagesScreenStackParamList,
};
