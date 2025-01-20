import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { PostOnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'Preferences'
>;

export enum PreferenceTypes {
  MEME_PREFERENCE = 'MemePreference',
  MATCH_PREFERENCE = 'MatchPreference',
}
