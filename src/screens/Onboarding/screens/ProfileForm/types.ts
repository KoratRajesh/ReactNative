import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { OnboardingScreenStackParamList } from '../../types';
import { OnboardingScreenRoutes } from '../../routes';

export type ProfileFormScreenNavigationProp = NativeStackNavigationProp<
  OnboardingScreenStackParamList,
  OnboardingScreenRoutes.ProfileForm
>;

export type Props = NativeStackScreenProps<
  OnboardingScreenStackParamList,
  OnboardingScreenRoutes.ProfileForm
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
