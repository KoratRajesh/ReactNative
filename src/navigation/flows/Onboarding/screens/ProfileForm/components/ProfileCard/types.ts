import { UserDetailsFormFieldAttributes } from '../../types';

export interface Props {
  formFields: UserDetailsFormFieldAttributes[];
  onFormComplete?: () => void;
}

export interface ProfilePicCardProps {
  sourceUri?: string | null;
  onComplete: () => void;
  onPicSelect: (imageUri: string) => void;
}
