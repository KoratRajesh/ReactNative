import type { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { UserSentMessageProps } from '../../../../components';

import type { ChatRoom, Message } from '@types';
import type { InternalChatMessagesScreenStackParamList } from '../../../../types';

interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  data: Message;
  otherUserName: string;
  selfUserId: number;
  focusInput?: () => void;
  scrollToBottom?: () => void;
  avatarUrl: string;
  isDeletedChatroom?: boolean;
  onClickAppAction: (action: string) => void;
  onRetry: () => Promise<void>;
}

interface UserSentMessageWithGestureProps extends UserSentMessageProps {
  chatRoomId: ChatRoom['chatRoomId'];
  isDeletedChatroom?: boolean;
  focusInput?: () => void;
  scrollToBottom?: () => void;
}

type NavigationProp = CompositeScreenProps<
  NativeStackScreenProps<
    InternalChatMessagesScreenStackParamList,
    'NonCSChatMessagesList'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>['navigation'];

export type { Props, UserSentMessageWithGestureProps, NavigationProp };
