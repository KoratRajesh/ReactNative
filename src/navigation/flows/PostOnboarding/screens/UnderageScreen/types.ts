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
  Memevibe: undefined;
  MemeLanguage: undefined;
  RejectedPhoto: undefined;
  UnderageInit: {
    initData: InitData;
  };
};
