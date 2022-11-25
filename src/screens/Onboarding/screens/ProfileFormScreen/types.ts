import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { OnboardingScreenStackParamList } from '@navigation';
import { OnboardingScreenRoutes } from '@routes';

export type ProfileFormScreenNavigationProp = NativeStackNavigationProp<
  OnboardingScreenStackParamList,
  OnboardingScreenRoutes.ProfileForm
>;

export type UserDetailsFormFieldName =
  | 'NAME'
  | 'AGE'
  | 'GENDER'
  | 'PRONOUNS'
  | 'GALLERY';

export type UserDetailsFormFieldAttributes = {
  name: UserDetailsFormFieldName;
  isMandatory: boolean;
};
