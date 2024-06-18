import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { InternalChatMessagesScreenStackParamList } from '../../types';
import type { PostOnboardingFlowStackParamList } from '../../../../types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<
    InternalChatMessagesScreenStackParamList,
    'NonCSChatMessagesList'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type NavigationProp = Props['navigation'];

export type { NavigationProp, Props };

export type InputboxRef = {
  focusChatbox: () => void;
};
