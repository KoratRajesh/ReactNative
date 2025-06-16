import type {
  ExternalChatroom,
  FriendChatRoom,
  GoldenMatchChatRoom,
  MatchChatRoom,
  OutreachChatRoom,
  RewardsChatroom,
} from '@types';
import type { UseQueryOptions, UseQueryResult } from '@tanstack/react-query';

type BaseArgs<T> = Omit<
  UseQueryOptions<T[], unknown, T[], string[]>,
  'queryKey' | 'queryFn' | 'select'
> & { chatRoomType?: 'empty' | 'nonEmpty' | 'both' };

type ArchivedQueryArgs = BaseArgs<FriendChatRoom> & {
  chatListType: 'archived';
  chatRoomType: 'nonEmpty' | 'empty' | 'both';
};
type ArchivedQueryResult = UseQueryResult<(FriendChatRoom | MnOChatRoom)[]>;

type FriendsQueryArgs = BaseArgs<FriendChatRoom> & { chatListType: 'friends' };
type FriendsQueryResult = UseQueryResult<Array<FriendChatRoom>>;

type MnOChatRoom =
  | GoldenMatchChatRoom
  | MatchChatRoom
  | OutreachChatRoom
  | ExternalChatroom
  | RewardsChatroom;
type MnOQueryArgs = BaseArgs<FriendChatRoom> & {
  chatListType: 'matchesAndOutreach';
};
type MnOQueryResult = UseQueryResult<MnOChatRoom[]>;

type DeletedQueryArgs = BaseArgs<FriendChatRoom> & {
  chatListType: 'deleted';
};

type DeletedQueryResult = UseQueryResult<MnOChatRoom[]>;

export type {
  ArchivedQueryArgs,
  ArchivedQueryResult,
  FriendsQueryArgs,
  FriendsQueryResult,
  MnOChatRoom,
  MnOQueryArgs,
  MnOQueryResult,
  DeletedQueryArgs,
  DeletedQueryResult,
};
