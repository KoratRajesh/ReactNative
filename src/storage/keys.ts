export enum StorageKeys {
  AuthToken = 'AuthToken',
  DeviceKey = 'DeviceKey',
  FCMToken = 'FCMToken',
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
  LatestReactionOnMatchRec = 'meta.latestReactionOnMatchRec',
  MatchFetchTimeStamp = 'meta.matchFetchTimeStamp',
  MemeSwipes = 'meta.memeSwipes',
}
