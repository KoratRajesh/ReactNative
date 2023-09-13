import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';
import { CamelCasedPropertiesDeep } from 'type-fest';
import { MatchWidgetRaw } from '@api/v3/matches/types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'MatchSuggestion'
>;
export type MatchSuggestionScreenNavigationProp = Props['navigation'];

export type MatchWidget = CamelCasedPropertiesDeep<MatchWidgetRaw>;
