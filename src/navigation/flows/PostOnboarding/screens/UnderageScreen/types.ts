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
  RejectedPhoto: undefined;
  MatchPreferencesInit: undefined;
  UnderageInit: {
    initData: InitData;
  };
};
