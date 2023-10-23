import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingFlowStackParamList } from '../../types';

export type TransformedData = {
  cloudinary?: string;
  local: string;
  status: 'loading' | 'success' | 'failure' | 'initial';
  uuid: string;
  id?: number;
  externalId?: string;
  externalSource?: string;
  publicId?: string;
};

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'PhotoUpload'
>;
