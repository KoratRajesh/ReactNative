import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type {
  PhotoPendingAction,
  ProfileCompletionFieldType,
  UserProfileScreenStackParamList,
} from '../../types';
import type { PostOnboardingFlowStackParamList } from '../../../../types';
import { SaveUserProfileAPIInputData } from '@api/v2/users/profiles/types';
import { UserProfile } from '@types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UserProfileScreenStackParamList, 'ProfileCompletion'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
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
