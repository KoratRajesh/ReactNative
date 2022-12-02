import { ReactNode } from 'react';

export interface Props<V> {
  bottomSheetContent?: ReactNode;
  bottomSheetHeader?: ReactNode;
  defaultValue?: V;
  isFirstField?: boolean;
  isInitiallyFocused?: boolean;
  onEdit?: () => void;
}

export interface FormFieldRef<T> {
  blur: () => void;
  focus: () => void;
  getValue: () => T | Promise<T>;
  getIsValid: () => boolean;
  setIsValid: (isValid: boolean) => void;
}
