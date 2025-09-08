import type { ChatRoom, MatchActionType, Message } from '@types';

import type { CompositeScreenProps } from '@react-navigation/native';
import type { InternalChatMessagesScreenStackParamList } from '../../../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import type { UserSentMessageProps } from '../../../../components';
import { AIHelperCallbackEnum } from '../../../SelectedChatMessage/components/ReportMenuOption/types';

interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  data: Message;
  otherUserName: string;
  selfUserId: number;
  avatarUrl: string;
  isDeletedChatroom?: boolean;
  onClickAppAction: (action: string) => void;
  onPressReply: () => void;
  onRetry: () => Promise<void>;
  isAIBotChatroom?: boolean;
  onPressFeedback?: () => void;
  onReportProfile?: (messageId: string) => void;
  isCommunityChat?: boolean;
  chatroomIdentifier?: string;
  usermatchType?: MatchActionType;
  rematchInfo?: string;
  enableNewLongPressUi?: boolean;
  _aiHelperCallback?: (type: AIHelperCallbackEnum, messageId: string) => void;
}

interface UserSentMessageWithGestureProps extends UserSentMessageProps {
  chatRoomId: ChatRoom['chatRoomId'];
  chatroomIdentifier?: string;
  isDeletedChatroom?: boolean;
  enableNewLongPressUi?: boolean;
  _aiHelperCallback?: (type: AIHelperCallbackEnum, messageId: string) => void;
}

type NavigationProp = CompositeScreenProps<
  NativeStackScreenProps<
    InternalChatMessagesScreenStackParamList,
    'NonCSChatMessagesList'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>['navigation'];

type BotNavigationProp =
  NativeStackScreenProps<PostOnboardingFlowStackParamList>['navigation'];

export type {
  Props,
  UserSentMessageWithGestureProps,
  NavigationProp,
  BotNavigationProp,
};
