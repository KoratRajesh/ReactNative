import type { CompositeScreenProps } from '@react-navigation/native';
import type { InternalChatMessagesScreenStackParamList } from '../../types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PostOnboardingFlowStackParamList } from '../../../../types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<
    InternalChatMessagesScreenStackParamList,
    'POVFullScreen'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export { Props };
