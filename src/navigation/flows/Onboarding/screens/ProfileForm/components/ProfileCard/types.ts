import type { UserDetailsFormFieldAttributes } from '../../types';

export interface Props {
  formFields: UserDetailsFormFieldAttributes[];
  onFormFillStart?: () => void;
  onFormFillComplete?: () => void;
}

export interface ProfilePicCardProps {
  sourceUri?: string;
  onComplete: () => void;
  onPicSelect: (imageUri: string) => void;
}
