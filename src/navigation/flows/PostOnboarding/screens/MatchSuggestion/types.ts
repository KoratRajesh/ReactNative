import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'MatchSuggestion'
>;
export type MatchSuggestionScreenNavigationProp = Props['navigation'];
