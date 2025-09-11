import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { ChatRoom, DateStampMessage, Message } from '@types';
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
  list: ChatRoom[];
  onRestoreSuccess: () => void;
  onTilePress: (data: {
    chatRoomId: string;
    lastMessage?: Exclude<Message, DateStampMessage> | null;
    chatRoomData?: ChatRoom;
    userName?: string;
    userId?: number;
  }) => void;
}

export type {
  ArchivedChatsScreenNavigationProp,
  EmptyChatsCardProps,
  NonEmptyChatsCardProps,
  Props,
};
