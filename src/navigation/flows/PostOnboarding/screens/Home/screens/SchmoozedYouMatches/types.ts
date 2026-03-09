import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SchmoozedYouFlowStackParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { MatchProfile } from '@api/v3/matches/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<SchmoozedYouFlowStackParamList, 'SchmoozedYouMatches'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type SchmoozedYouMatchesScreenNavigationProp = Props['navigation'];

export type { SchmoozedYouMatchesScreenNavigationProp, Props };

interface SyFlatListItemHeader {
  type: 'header';
  title: string;
  bucketName: string;
  id: string;
}

interface SyFlatListItemMatch {
  type: 'item';
  match: MatchProfile;
  isLocked: boolean;
  flattenedIndex: number;
  columnIndex: number;
  rowIndex: number;
  id: string;
}

export type SyFlatListItem = SyFlatListItemHeader | SyFlatListItemMatch;

export type AdvancedFilterType =
  | 'age'
  | 'height'
  | 'beyond_max_distance'
  | 'distance'
  | 'religious_belief'
  | 'dating_intentions'
  | 'smoking_habit'
  | 'drinking_habit'
  | 'languages';
