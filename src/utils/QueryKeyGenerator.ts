const QueryKeyGenerator = {
  // User data
  AllUsers: () => ['users'],
  MatchUser: (userId: number) => ['users', userId],
  SelfUser: () => ['users', 'me'],
  SelfUserMemeSeeds: () => ['users', 'me', 'seeds'],

  // Meme data
  AllMemes: () => ['memes'],
  SwipeableMemes: () => ['memes', 'swipeable'],
} as const;

export default QueryKeyGenerator;
