import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'ProfilePicForm'
>;

export type ProfileFormScreenNavigationProp = Props['navigation'];
