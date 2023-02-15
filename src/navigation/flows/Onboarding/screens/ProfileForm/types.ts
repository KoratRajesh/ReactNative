import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import type { OnboardingFlowStackParamList } from '../../types';

export type ProfileFormScreenNavigationProp = NativeStackNavigationProp<
  OnboardingFlowStackParamList,
  'ProfileForm'
>;

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'ProfileForm'
>;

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
