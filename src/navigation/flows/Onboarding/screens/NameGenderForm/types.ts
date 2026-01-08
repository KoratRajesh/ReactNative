import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RefObject } from 'react';
import { OnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'NameGenderForm'
>;

export type UserDetailsFormFieldType = {
  NAME: string;
  GENDER: string;
};
export type AgeRoute = {
  firstName: string;
  gender: GenderFields;
};
export type FieldRef =
  | RefObject<FormFieldRef<'GENDER'>>
  | RefObject<FormFieldRef<'NAME'>>;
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
