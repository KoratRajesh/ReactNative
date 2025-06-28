import { StyleProp, TextStyle } from 'react-native';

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
  infoTextArray?: {
    text: string;
    style?: StyleProp<TextStyle>;
  }[];
}

export enum ScoringCriteriaType {
  ProfileQuality = 'Profile Quality',
  MemeSwipes = 'Meme swipes',
  TrustSafety = 'Trust & Safety',
}

export enum BoostScorActionType {
  swipeMemes = 'Swipe Memes',
  updateProfile = 'Update profile',
  ageRange = 'Age Range',
  verifyProfile = 'Verify profile',
  uploadPhotos = 'Upload Photos',
}
