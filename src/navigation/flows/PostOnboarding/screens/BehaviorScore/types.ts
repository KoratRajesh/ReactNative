type BehaviorScoreScreenStackParamList = {
  BehaviorScoreHome: undefined;
  RecentScoreImpact: {
    list: ScoreCheckListProps[];
  };
  ScoreDetailScreen: undefined;
  HowToUseSchmooze: undefined;
};

export type { BehaviorScoreScreenStackParamList };

export interface ScoreCheckListProps {
  infoText: string;
  color: string;
  score: string;
  varient?: 'white' | 'grey';
}

export enum ScoringCriteriaType {
  ProfileQuality = 'Profile Quality',
  MemeSwipes = 'Meme swipes',
  TrustSafety = 'Trust & Safety',
}
