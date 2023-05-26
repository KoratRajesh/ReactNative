import type { Gender } from '@types';

export interface Props {
  initialSelectedGenders?: Gender[];
  onSubmit?: () => void;
}

export type AgeProp = [
  number, // initialMaxAge:
  number //initialMinAge:
];
