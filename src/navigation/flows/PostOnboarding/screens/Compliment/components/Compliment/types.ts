import { ScrollToComponent } from '../../../MatchRizz/types';

export type Props = {
  section: ScrollToComponent;
  onPressSend: (message: string) => void;
};

export type FocusRef = {
  focusInput: () => void;
};
