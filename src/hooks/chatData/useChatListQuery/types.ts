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
> & {
  chatRoomType?: 'empty' | 'nonEmpty' | 'both';
};

type FriendsQueryArgs = { chatListType: 'friends' } & BaseArgs<FriendChatRoom>;
type FriendsQueryResult = UseQueryResult<Array<FriendChatRoom>>;

type MnOChatRoom = GoldenMatchChatRoom | MatchChatRoom | OutreachChatRoom;
type MnOQueryArgs = {
  chatListType: 'matchesAndOutreach';
} & BaseArgs<FriendChatRoom>;
type MnOQueryResult = UseQueryResult<MnOChatRoom[]>;

type AllChatRoom = FriendChatRoom | MnOChatRoom;

type AllQueryArgs = { chatListType: 'both' } & BaseArgs<AllChatRoom>;

type AllChatroomQueryResult = UseQueryResult<AllChatRoom[]>;
export type {
  FriendsQueryArgs,
  FriendsQueryResult,
  MnOChatRoom,
  MnOQueryArgs,
  MnOQueryResult,
  AllChatRoom,
  AllQueryArgs,
  AllChatroomQueryResult,
};
