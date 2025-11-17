import { ActionType } from '../Genie/types';

export type Props = {
  pronoun: string;
  onPressSuggetion: (text: ActionType) => void;
};
