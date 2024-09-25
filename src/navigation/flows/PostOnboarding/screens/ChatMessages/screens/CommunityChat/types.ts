import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { InternalChatMessagesScreenStackParamList } from '../../types';
import type { PostOnboardingFlowStackParamList } from '../../../../types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<
    InternalChatMessagesScreenStackParamList,
    'CommunityChat'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type CommunityChatNavProp = Props['navigation'];

export type { CommunityChatNavProp, Props };
