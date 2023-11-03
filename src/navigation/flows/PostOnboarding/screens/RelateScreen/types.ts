import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'RelateMeme'
>;
export type MatchSuccessNavigationProp = Props['navigation'];
