import { textVariants } from '@foundation';

export interface Props {
  score: string;
  backgroundColor?: string;
  textColor?: string;
  variant?: keyof typeof textVariants;
  isGreen: boolean;
}
