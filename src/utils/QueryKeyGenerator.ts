const QueryKeyGenerator = {
  AllUsers: () => ['users'],
  SelfUser: () => ['users', 'me'],
  SelfUserMemeSeeds: () => ['users', 'me', 'seeds'],
  MatchUser: (userId: number) => ['users', userId],
} as const;

export { QueryKeyGenerator };
