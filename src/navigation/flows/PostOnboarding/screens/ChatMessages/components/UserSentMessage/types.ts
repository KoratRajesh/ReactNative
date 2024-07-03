import type { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { UserSentMessage } from '@types';
import type { InternalChatMessagesScreenStackParamList } from '../../types';

export interface Props {
  message: UserSentMessage;
  otherUserName: string;
  selfUserId: number;
  onRetry: () => Promise<void>;
  onClickAppAction: (action: string) => void;
  onGenerateLinkPreview: (message: UserSentMessage) => void;
  matchProfilePhoto?: string;
  onPressReply?: () => void;
  isBotChatroom?: boolean;
}

export type NavigationProp = CompositeScreenProps<
  NativeStackScreenProps<
    InternalChatMessagesScreenStackParamList,
    'CSChatMessagesList' | 'NonCSChatMessagesList'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>['navigation'];
