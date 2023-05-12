import type { ChatRoom } from '@types';

const QueryKeyGenerator = {
  // Chat data
  ChatRoom: (roomId: ChatRoom['chatRoomId']) => ['chatRoom', roomId],
  AllChatRoomList: () => ['chatRoom', 'list'],
  ChatRoomList: (
    listType: 'matchesAndOutreach' | 'friends',
    roomType: 'empty' | 'nonEmpty' | 'both'
  ) => ['chatRoom', 'list', listType, roomType],
  AllChatMessages: () => ['chatMessages'],
  ChatMessages: (chatRoomId: ChatRoom['chatRoomId']) => [
    'chatMessages',
    chatRoomId,
  ],

  // User data
  AllUsers: () => ['users'],
  MatchUsers: () => ['users', 'match'],
  OtherUser: (userId: number) => ['users', userId],
  SelfUser: () => ['users', 'me'],
  SelfUserMemeSeeds: () => ['users', 'me', 'seeds'],

  // User profile data sources
  ArtistSearch: (searchTerm: string) => ['profile', 'artistList', searchTerm],
  ArtistSearchToken: () => ['profile', 'artistToken'],
  MediaSearch: (searchTerm: string) => ['profile', 'mediaList', searchTerm],
  UniversitySearch: (searchTerm: string) => [
    'profile',
    'universityList',
    searchTerm,
  ],
  OPStatus: () => ['profile', 'opStatus'],

  // Meme data
  AllMemes: () => ['memes'],
  SwipeableMemes: () => ['memes', 'swipeable'],
} as const;

export default QueryKeyGenerator;
