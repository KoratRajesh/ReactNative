import type { Gender } from '@types';

export interface Props {
  initialSelectedGenders?: Gender[];
  onSubmit?: () => void;
  flow: 'underage' | 'onboarding';
  hideLoading?: boolean;
}

export type AgeProp = [
  number, // initialMaxAge:
  number //initialMinAge:
];
