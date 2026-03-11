import { FlowName } from '@api/v1/auth/types';
import { OnboardingFlowStackParamList } from '../types';

export type Props = {
  progress?: number;
  flowName?: FlowName;
  stepName?: keyof OnboardingFlowStackParamList | '';
};
