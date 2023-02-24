import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { OnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'ProfileForm'
>;

export type ProfileFormScreenNavigationProp = Props['navigation'];

export type UserDetailsFormFieldType = {
  NAME: string;
  AGE: Date;
  GENDER: string;
  PRONOUNS: string[];
  GALLERY: string[];
};

export type UserDetailsFormFieldName = keyof UserDetailsFormFieldType;

export type UserDetailsFormFieldAttributes = {
  name: UserDetailsFormFieldName;
  isMandatory: boolean;
};
