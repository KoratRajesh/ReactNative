import type { ChatRoom } from '@types';
import { CompositeScreenProps } from '@react-navigation/native';
import { InternalChatMessagesScreenStackParamList } from '../../../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export interface Props {
  chatRoomId?: ChatRoom['chatRoomId'];
  navigation: CompositeScreenProps<
    NativeStackScreenProps<
      InternalChatMessagesScreenStackParamList,
      'CommunityChat'
    >,
    NativeStackScreenProps<PostOnboardingFlowStackParamList>
  >['navigation'];
}
