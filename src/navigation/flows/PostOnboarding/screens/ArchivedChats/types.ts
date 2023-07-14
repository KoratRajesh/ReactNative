import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { DateStampMessage, Message } from '@types';
import type { PostOnboardingFlowStackParamList } from '../../types';
import { Chatroom } from '@db';

type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'ArchivedChats'
>;

type ArchivedChatsScreenNavigationProp = Props['navigation'];

interface EmptyChatsCardProps {
  onButtonPress: () => void;
}

interface NonEmptyChatsCardProps {
  list: Chatroom[];
  onRestoreSuccess: () => void;
  onTilePress: (data: {
    chatRoomId: string;
    lastMessage?: Exclude<Message, DateStampMessage> | null;
  }) => void;
}

export type {
  ArchivedChatsScreenNavigationProp,
  EmptyChatsCardProps,
  NonEmptyChatsCardProps,
  Props,
};
