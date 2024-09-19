import { IChatTab } from '../Header/types';

export interface Props {
  initialValue?: IChatTab;
  options: readonly IChatTab[];
  onChange?: (value: IChatTab) => void;
}
