import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingFlowStackParamList } from '../../types';
import { NavigationState, PartialState, Route } from '@react-navigation/native';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'OnboardingLocation'
>;

export type ResetState =
  | PartialState<NavigationState>
  | NavigationState
  | (Omit<NavigationState, 'routes'> & {
      routes: Omit<Route<string>, 'key'>[];
    });
