import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OnboardingFlowStackParamList } from '../../types';
import { RefObject } from 'react';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'NameGenderFormNonAd'
>;

export type UserDetailsFormFieldType = {
  NAME: string;
  GENDER: string;
};
export type AgeRoute = {
  firstName: string;
  gender: GenderFields;
};
export type FieldRef = RefObject<FormFieldRef<'GENDER' | 'NAME'>>;
export type UserDetailsFormFieldName = keyof UserDetailsFormFieldType;

export interface FormFieldRef<N extends UserDetailsFormFieldName> {
  getValue: () =>
    | UserDetailsFormFieldType[N]
    | Promise<UserDetailsFormFieldType[N]>;
  getIsValid: () => boolean;
  setIsValid: (isValid: boolean) => void;
  isCheckboxSelected: boolean;
}

export type GenderFields = 'Male' | 'Female' | 'Non-Binary' | null | undefined;
