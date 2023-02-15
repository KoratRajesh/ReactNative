import type { ReactNode } from 'react';

import type {
  UserDetailsFormFieldName,
  UserDetailsFormFieldType,
} from '../../types';

export interface Props<N extends UserDetailsFormFieldName> {
  bottomSheetContent?: ReactNode;
  bottomSheetHeader?: ReactNode;
  defaultValue?: UserDetailsFormFieldType[N];
  isFirstField?: boolean;
  isInitiallyFocused?: boolean;
  onEdit?: () => void;
}

export interface FormFieldRef<N extends UserDetailsFormFieldName> {
  blur: () => void;
  focus: () => void;
  getValue: () =>
    | UserDetailsFormFieldType[N]
    | Promise<UserDetailsFormFieldType[N]>;
  getIsValid: () => boolean;
  setIsValid: (isValid: boolean) => void;
}
