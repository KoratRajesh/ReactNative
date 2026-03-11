import { FlowName } from '@api/v1/auth/types';

export type Props = {
  submitHandler: () => void;
  flow: 'underage' | 'onboarding';
  hideLoading?: boolean;
  flowName?: FlowName;
};
