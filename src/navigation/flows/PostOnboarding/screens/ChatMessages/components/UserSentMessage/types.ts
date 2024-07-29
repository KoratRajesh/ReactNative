import type { CompositeScreenProps } from '@react-navigation/native';
import type { InternalChatMessagesScreenStackParamList } from '../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import type { UserSentMessage } from '@types';
import { ReportFnProps } from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import { BlockUserMeta } from '@api/v1/users/block/types';

export interface Props {
  message: UserSentMessage;
  otherUserName: string;
  selfUserId: number;
  onRetry: () => Promise<void>;
  onClickAppAction: (action: string) => void;
  onGenerateLinkPreview: (message: UserSentMessage) => void;
  matchProfilePhoto?: string;
  onPressReply?: () => void;
  onPressFeedback?: () => void;
  isBotChatroom?: boolean;
  onReportProfile?: (data: ReportFnProps, meta?: BlockUserMeta) => void;
}

export type NavigationProp = CompositeScreenProps<
  NativeStackScreenProps<
    InternalChatMessagesScreenStackParamList,
    'CSChatMessagesList' | 'NonCSChatMessagesList'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>['navigation'];
