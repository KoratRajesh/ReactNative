const QueryKeyGenerator = {
  // Chat data
  ChatList: (
    listType: 'matchesAndOutreach' | 'friends',
    roomType: 'empty' | 'nonEmpty' | 'both'
  ) => ['chats', listType, roomType],

  // User data
  AllUsers: () => ['users'],
  MatchUser: (userId: number) => ['users', userId],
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

  // Meme data
  AllMemes: () => ['memes'],
  SwipeableMemes: () => ['memes', 'swipeable'],
} as const;

export default QueryKeyGenerator;
