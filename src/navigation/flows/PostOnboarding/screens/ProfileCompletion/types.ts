import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';

import { SaveUserProfileAPIInputData } from '@api/v2/users/profiles/types';
import { UserProfile } from '@types';
import {
  PhotoPendingAction,
  ProfileCompletionFieldType,
} from '../UserProfile/types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'ProfileCompletion'
>;

export type ProfileCompletionNavigationProp = Props['navigation'];

export type RenderedComponentProps = {
  field: ProfileCompletionFieldType;
  userData?: UserProfile;
  isEditMode?: boolean;
  onValueChange: (
    hasValue: boolean,
    data?: SaveUserProfileAPIInputData,
    optimisticData?: Partial<UserProfile>
  ) => void;
  onSearchFocus?: () => void;
  pendingAction?: PhotoPendingAction;
};
