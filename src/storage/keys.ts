export enum StorageKeys {
  AuthToken = 'AuthToken',
  IsOnboardingComplete = 'IsOnboardingComplete',
  DeviceKey = 'DeviceKey',
  FCMToken = 'FCMToken',
  IsBlacklisted = 'IsBlacklisted',
  UserId = 'UserId',
  Contacts = 'Contacts',
  UserProfile = 'UserProfile',
}

export enum UserInfoStorageKeys {
  Dob = 'user.dob',
  FirstName = 'user.firstName',
  Gender = 'user.gender',
  MatchWithMaxAge = 'user.matchWithMaxAge',
  UserLoginMethod = 'user.userLoginMethod',
  MatchWithMinAge = 'user.matchWithMinAge',
  MatchWithGenders = 'user.matchWithGenders',
  ProfilePhoto = 'user.profilePhoto',
  Pronouns = 'user.pronouns',
  ReviewState = 'user.reviewState',
  UserId = 'user.userId',
  UserMedia = 'user.userMedia',
  MemeShareUrl = 'user.memeShareUrl',
  OnboardingNavState = 'user.onboardingNavState',
}

export enum MetaInfoStorageKeys {
  CSChatRoomId = 'meta.csChatRoomId',
  LatestReactionOnMatchRec = 'meta.latestReactionOnMatchRec',
  MatchFetchTimeStamp = 'meta.matchFetchTimeStamp',
  MemeSwipes = 'meta.memeSwipes',
  UgcTnCAgreed = 'meta.ugcTncAgreed',
  MemeSwipeFUECompleted = 'meta.memeSwipeFUECompleted',
  InviteMemeSwipeFUECompleted = 'meta.inviteMemeSwipeFUECompleted',
  WidgetData = 'meta.widgetData',
  SpotifyToken = 'meta.spotifyToken',
  DeviceKeyboardHeight = 'meta.keyboardHeight',
  YayPressedRecently = 'meta.yayPressedRecently',
  YayPressTime = 'meta.yayPresstime',
  YayBackgroundTimestamp = 'meta.yaybackgroundTimestamp',
  TempMatchCountSnapshot = 'meta.tempMatchCountSnapshot',
}
