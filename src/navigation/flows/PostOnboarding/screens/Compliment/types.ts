export type SectionType =
  | 'POV_MEMES'
  | 'PHOTO_DUMP'
  | 'PROMPTS'
  | 'WATCHLIST'
  | 'ARTISTS'
  | 'UGC_MEMES';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'Compliment'
>;

export type NavigationProp = Props['navigation'];
export type ComplimentGetter = {
  name: string;
  index: number;
  section: SectionType | '';
};
