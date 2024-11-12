import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CsScreenStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<CsScreenStackParamList, 'ReportCSBug'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type ReportCSBugNavProp = Props['navigation'];
