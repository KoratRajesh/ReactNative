import { Baseplan } from '@types';

export type Props = {
  plan: Baseplan;
  type: 'CONSUMABLE' | 'SUBSCRIPTION' | 'NON_CONSUMABLE';
};
