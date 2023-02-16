import type states from './states';

export interface Props {
  label: string;
  type: keyof typeof states;
}
