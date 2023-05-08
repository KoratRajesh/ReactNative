import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { MnOChatRoom } from '@hooks';

import type {
  ChatRoom,
  DateStampMessage,
  FriendChatRoom,
  Message,
} from '@types';
import type { PostOnboardingFlowStackParamList } from '../../types';

type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'ArchivedChats'
>;

type ArchivedChatsScreenNavigationProp = Props['navigation'];

interface EmptyChatsCardProps {
  onButtonPress: () => void;
}

interface NonEmptyChatsCardProps {
  list: Array<FriendChatRoom | MnOChatRoom>;
  onTilePress: (data: {
    chatRoomId: ChatRoom['chatRoomId'];
    lastMessage?: Exclude<Message, DateStampMessage> | null;
  }) => void;
}

export type {
  ArchivedChatsScreenNavigationProp,
  EmptyChatsCardProps,
  NonEmptyChatsCardProps,
  Props,
};
