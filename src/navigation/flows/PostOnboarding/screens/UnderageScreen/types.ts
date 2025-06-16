export interface InitData {
  title: string;
  body1: string;
  body2: string;
  otherMeta: OtherMeta;
}

export interface OtherMeta {
  mediaUrl: string;
}

export type UnderageScreenStackParamList = {
  Incognito: undefined;
  MatchPreferences: undefined;
  MatchPreferencesInit: undefined;
  Profession: undefined;
  PhotoUpload: { incognitoStatus: boolean; showPicker: boolean };
  Memevibe: undefined;
  MemeLanguage: undefined;
  ProfileEdit: undefined;
  RejectedPhoto: { canChallenge: boolean; profilePics: string[] };
  UnderageInit: { initData: InitData };
};
