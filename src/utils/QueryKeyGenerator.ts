import type { ChatRoom } from '@types';

const QueryKeyGenerator = {
  // Chat data
  CSChatRoomId: () => ['chatMeta', 'customerSupport'],
  ChatRoom: (roomId: ChatRoom['chatRoomId']) => ['chatRoom', roomId],
  AllChatRoomList: () => ['chatRoom', 'list'],
  ChatRoomList: (
    listType: 'archived' | 'matchesAndOutreach' | 'friends',
    roomType: 'empty' | 'nonEmpty' | 'both'
  ) => ['chatRoom', 'list', listType, roomType],
  AllChatMessages: () => ['chatMessages'],
  CSChatMessages: (chatRoomId: ChatRoom['chatRoomId']) => [
    'chatMessages',
    'customerSupport',
    chatRoomId,
  ],
  ChatMessages: (chatRoomId: ChatRoom['chatRoomId']) => [
    'chatMessages',
    chatRoomId,
  ],

  // User data
  AllUsers: () => ['users'],
  MatchUsers: () => ['users', 'match'],
  OtherUser: (userId: number) => ['users', userId],
  SelfUser: () => ['users', 'self'],
  SelfUserMemeSeeds: () => ['users', 'self', 'seeds'],

  // User profile data sources
  ArtistSearch: (searchTerm: string) => ['profile', 'artistList', searchTerm],
  ArtistSearchToken: () => ['profile', 'artistToken'],
  MediaSearch: (searchTerm: string) => ['profile', 'mediaList', searchTerm],
  UniversitySearch: (searchTerm: string) => [
    'profile',
    'universityList',
    searchTerm,
  ],
  RecentlySharedUsers: () => ['recently', 'shared', 'users'],

  // Meme data
  AllMemes: () => ['memes'],
  SwipeableMemes: () => ['memes', 'swipeable'],
  ContactSearch: (searchTerm: string) => ['contact', 'search', searchTerm],

  // Metadata
  AppAvailabilityStatus: () => ['app', 'availabilityStatus'],
  CountryCode: () => ['app', 'countryCode'],
  MatchEquation: () => ['app', 'matchEquation'],
} as const;

export default QueryKeyGenerator;
