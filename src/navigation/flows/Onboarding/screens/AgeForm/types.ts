export type AgeRefProps = {
  getIsValid: () => boolean;
  setIsValid: (isValid: boolean) => void;
  getAge: () => number;
};

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { OnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'AgeForm'
>;
