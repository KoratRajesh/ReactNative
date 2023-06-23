import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingFlowStackParamList } from '../../types';

export type TransformedData = {
  cloudinary?: string;
  local: string;
  status: 'loading' | 'success' | 'failure' | 'initial';
};

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'PhotoUpload'
>;
