import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CamelCasedPropertiesDeep } from 'type-fest';
import { MatchWidgetRaw } from '@api/v3/matches/types';

import { CompositeScreenProps } from '@react-navigation/native';
import { PostOnboardingFlowStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<PostOnboardingFlowStackParamList, 'MatchSuggestion'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
export type MatchSuggestionScreenNavigationProp = Props['navigation'];

export type MatchWidget = CamelCasedPropertiesDeep<MatchWidgetRaw>;

export let isMatchRecNudgeShown = false;
export const setMatchRecNudgeShown = (value: boolean) => {
  isMatchRecNudgeShown = value;
};
