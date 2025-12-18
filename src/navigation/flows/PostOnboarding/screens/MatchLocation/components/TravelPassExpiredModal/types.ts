import { Intervention } from '@types';

export interface Props {
  onClose: () => void;
  intervention: Intervention | null;
}
