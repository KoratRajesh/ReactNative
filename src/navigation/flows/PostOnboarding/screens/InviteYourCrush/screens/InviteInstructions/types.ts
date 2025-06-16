import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { InviteYourCrushStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<InviteYourCrushStackParamList, 'InviteInstructions'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
