const QueryKeyGenerator = {
  AllUsers: () => ['users'],
  SelfUser: () => ['users', 'me'],
  MatchUser: (userId: number) => ['users', userId],
};

export { QueryKeyGenerator };
