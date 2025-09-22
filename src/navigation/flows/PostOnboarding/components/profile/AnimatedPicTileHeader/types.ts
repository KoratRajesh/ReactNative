import { Compliment } from '@types';

export type Props = {
  isSuperliked: boolean;
  compliment: Compliment | null;
  name: string;
  variant: 'blue' | 'green';
  onPressHeader?: () => void;
  pokeNote?: string | null;
};
