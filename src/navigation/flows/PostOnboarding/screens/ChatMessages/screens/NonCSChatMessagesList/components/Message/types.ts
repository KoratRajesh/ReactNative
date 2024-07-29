import type { ChatRoom, Message } from '@types';

import type { CompositeScreenProps } from '@react-navigation/native';
import type { InternalChatMessagesScreenStackParamList } from '../../../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import type { UserSentMessageProps } from '../../../../components';
import { ReportFnProps } from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { BlockUserMeta } from '@api/v1/users/block/types';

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
  onReportProfile?: (data: ReportFnProps, meta?: BlockUserMeta) => void;
}

interface UserSentMessageWithGestureProps extends UserSentMessageProps {
  chatRoomId: ChatRoom['chatRoomId'];
  isDeletedChatroom?: boolean;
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
