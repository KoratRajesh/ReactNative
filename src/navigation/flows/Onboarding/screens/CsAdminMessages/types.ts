import { CompositeScreenProps } from '@react-navigation/native';
import { CsScreenStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<CsScreenStackParamList, 'CsAdminMessagesOnboarding'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type CsFaqNavigationProp = Props['navigation'];
