import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'MatchSuggestions'
>;
export type MatchSuggestionScreenNavigationProp = Props['navigation'];
