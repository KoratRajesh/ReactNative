import type { UserDetailsFormFieldAttributes } from '../../types';

export interface Props {
  formFields: UserDetailsFormFieldAttributes[];
  onFormFillComplete?: () => void;
}

export interface ProfilePicCardProps {
  sourceUri?: string;
  onComplete: () => void;
  onPicSelect: (imageUri: string) => void;
}
