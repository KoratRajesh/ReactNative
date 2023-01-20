import { UserDetailsFormFieldAttributes } from '../../types';

export interface Props {
  formFields: UserDetailsFormFieldAttributes[];
  onFormComplete?: () => void;
}

export interface ProfilePicCardProps {
  sourceUri?: string;
  onComplete: () => void;
  onPicSelect: (imageUri: string) => void;
}
