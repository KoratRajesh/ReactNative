import { PhotoPendingAction } from '@navigation/flows/PostOnboarding/screens/UserProfile/types';

export interface SubmitProps {
  isUpdate: boolean;
  originalID?: number;
}

export type Props = {
  hideHeader?: boolean;
  flow: 'edit-profile' | 'profile-completion';
  onLayout?: (offset: number) => void;
  pendingAction?: PhotoPendingAction;
  isFromForceVerification?: boolean;
};

export type AddPhotoRef = {
  onAddPhotos: (flow: 'normal' | 'verification') => void;
};
