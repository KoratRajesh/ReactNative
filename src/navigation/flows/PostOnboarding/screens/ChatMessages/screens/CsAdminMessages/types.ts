import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { InternalChatMessagesScreenStackParamList } from '../../types';
import type { PostOnboardingFlowStackParamList } from '../../../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    InternalChatMessagesScreenStackParamList,
    'CsAdminMessages'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type CsAdminNavProp = Props['navigation'];
