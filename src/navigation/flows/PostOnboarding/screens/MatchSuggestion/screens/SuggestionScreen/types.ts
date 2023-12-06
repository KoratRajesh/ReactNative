import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CamelCasedPropertiesDeep } from 'type-fest';
import { MatchWidgetRaw } from '@api/v3/matches/types';
import { PostOnboardingFlowStackParamList } from '../../../../types';
import { CompositeScreenProps } from '@react-navigation/native';
import { MatchSuggestionScreenStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    MatchSuggestionScreenStackParamList,
    'SuggestionScreen'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
export type MatchSuggestionScreenNavigationProp = Props['navigation'];

export type MatchWidget = CamelCasedPropertiesDeep<MatchWidgetRaw>;
