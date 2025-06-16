import { IPovCardDetails } from '@api/v3/matches/types';
import { textVariants } from '@foundation';

export type Props = {
  cardDetails: IPovCardDetails;
  variant?: 'sm' | 'lg';
};

export type FontVariants = {
  header: keyof typeof textVariants;
  category: keyof typeof textVariants;
};
