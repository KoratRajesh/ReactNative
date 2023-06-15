import type { ReactElement, RefObject } from 'react';

import type { FormFieldRef, FormFieldProps } from '../FormFields';
import type {
  UserDetailsFormFieldAttributes,
  UserDetailsFormFieldName,
  UserDetailsFormFieldType,
} from '../../types';
import { FormStepAction } from '../ProfileCard/types';

export interface Props {
  profilePicSourceUri: string;
  fields: UserDetailsFormFieldAttributes[];
  onProgressUpdate?: () => void;
  onFieldSubmit?: (data: UserDetailsFormFieldType) => void;
  onComplete?: () => void;
  dispatchFormStep: React.Dispatch<FormStepAction>;
  setProfilePicUri: React.Dispatch<React.SetStateAction<string>>;
}

export type ComponentMap<
  T extends UserDetailsFormFieldName = UserDetailsFormFieldName
> = {
  [key in T]: {
    component: ReactElement<FormFieldProps<T>>;
    ref: RefObject<FormFieldRef<T>>;
  };
};
