import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CsScreenStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<CsScreenStackParamList, 'CsFaqAnswer'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type CsFaqAnswerNavigationProp = Props['navigation'];
