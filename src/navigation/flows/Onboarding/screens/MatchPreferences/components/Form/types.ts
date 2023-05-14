import type { Gender } from '@types';

export interface Props {
  initialMaxAge?: number;
  initialMinAge?: number;
  initialSelectedGenders?: Gender[];
  onSubmit?: () => void;
}

export type AgeProp = [
  number, // initialMaxAge:
  number //initialMinAge:
];
