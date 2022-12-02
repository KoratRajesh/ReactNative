import { MutableRefObject, ReactElement } from 'react';

import { FormFieldRef, FormFieldProps } from '../FormFields';
import {
  UserDetailsFormFieldAttributes,
  UserDetailsFormFieldName,
} from '../../types';

export interface Props {
  profilePicSourceUri: string;
  fields: UserDetailsFormFieldAttributes[];
  onProgressUpdate?: () => void;
}

export type ComponentMap = Record<
  UserDetailsFormFieldName,
  {
    ref: MutableRefObject<FormFieldRef<unknown>>;
    component: ReactElement<FormFieldProps<unknown>>;
  }
>;
