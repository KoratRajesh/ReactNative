import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'NotificationPermission'
>;
export enum UserVariant {
  A = 'A',
  B = 'B',
}
