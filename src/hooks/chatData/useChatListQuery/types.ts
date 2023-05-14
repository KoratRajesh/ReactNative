import type { UseQueryOptions, UseQueryResult } from '@tanstack/react-query';

import type {
  FriendChatRoom,
  GoldenMatchChatRoom,
  MatchChatRoom,
  OutreachChatRoom,
} from '@types';

type BaseArgs<T> = Omit<
  UseQueryOptions<T[], unknown, T[], string[]>,
  'queryKey' | 'queryFn' | 'select'
> & { chatRoomType?: 'empty' | 'nonEmpty' | 'both' };

type ArchivedQueryArgs = BaseArgs<FriendChatRoom> & {
  chatListType: 'archived';
  chatRoomType: 'nonEmpty';
};
type ArchivedQueryResult = UseQueryResult<(FriendChatRoom | MnOChatRoom)[]>;

type FriendsQueryArgs = BaseArgs<FriendChatRoom> & { chatListType: 'friends' };
type FriendsQueryResult = UseQueryResult<Array<FriendChatRoom>>;

type MnOChatRoom = GoldenMatchChatRoom | MatchChatRoom | OutreachChatRoom;
type MnOQueryArgs = BaseArgs<FriendChatRoom> & {
  chatListType: 'matchesAndOutreach';
};
type MnOQueryResult = UseQueryResult<MnOChatRoom[]>;

type AllChatRoom = FriendChatRoom | MnOChatRoom;

type AllQueryArgs = { chatListType: 'both' } & BaseArgs<AllChatRoom>;

type AllChatroomQueryResult = UseQueryResult<AllChatRoom[]>;
export type {
  ArchivedQueryArgs,
  ArchivedQueryResult,
  FriendsQueryArgs,
  FriendsQueryResult,
  MnOChatRoom,
  MnOQueryArgs,
  MnOQueryResult,
  AllChatRoom,
  AllQueryArgs,
  AllChatroomQueryResult,
};
