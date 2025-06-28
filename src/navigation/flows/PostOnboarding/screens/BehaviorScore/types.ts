// import { NativeStackScreenProps } from '@react-navigation/native-stack';
// import { PostOnboardingFlowStackParamList } from '../../types';

// export type Props = NativeStackScreenProps<
//   PostOnboardingFlowStackParamList,
//   'BehaviorScore'
// >;

export type BehaviorScoreScreenStackParamList = {
  BehaviorScoreHome: undefined;
  RecentScoreImpact: undefined;
  ScoreDetailScreen: undefined;
  HowToUseSchmooze: undefined;
  recentImpacts: {
    data: ScoreCheckListProps[]
  }
};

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
