import type { UserDetailsFormFieldAttributes } from '../../types';

export interface Props {
  formFields: UserDetailsFormFieldAttributes[];
  onFormFillStart?: () => void;
  onFormFillComplete?: () => void;
}

export interface FormStepState {
  isOnFormStep: boolean;
}
interface FormStepActionShow {
  type: 'SHOW_FORM_STEP';
}

interface FormStepActionHide {
  type: 'HIDE_FORM_STEP';
}

export type FormStepAction = FormStepActionShow | FormStepActionHide;
