export enum StorageKeys {
  AuthToken = 'AuthToken',
  DeviceKey = 'DeviceKey',
}

export enum UserInfoStorageKeys {
  Dob = 'user.dob',
  FirstName = 'user.firstName',
  Gender = 'user.gender',
  IsOnboardingComplete = 'user.isOnboardingComplete',
  MatchWithMaxAge = 'user.matchWithMaxAge',
  MatchWithMinAge = 'user.matchWithMinAge',
  MatchWithGenders = 'user.matchWithGenders',
  ProfilePhoto = 'user.profilePhoto',
  Pronouns = 'user.pronouns',
  ReviewState = 'user.reviewState',
  UserId = 'user.userId',
}

export enum MetaInfoStorageKeys {
  MemeSwipes = 'meta.memeSwipes',
  MatchFetchTimeStamp = 'meta.matchFetchTimeStamp',
  HasSwipedForFirstMatches = 'meta.hasSwipedForFirstMatches',
}
