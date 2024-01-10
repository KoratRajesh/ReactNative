import { textMap } from './ComplimentSection';
export type Props = {
  section: keyof typeof textMap;
  borderRadius: number;
  variant: 'blue' | 'green';
  meta?: { index: number };
};
