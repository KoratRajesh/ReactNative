export type AgeRefProps = {
  getIsValid: () => boolean;
  setIsValid: (isValid: boolean) => void;
  getDob: () => Date;
  focusDay: () => void;
};

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { OnboardingFlowStackParamList } from '../../types';
import { AgeRoute } from '../NameGenderForm';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'AgeFormNonAd'
>;
export type ProfessionRoute = AgeRoute & {
  dob: string;
};
