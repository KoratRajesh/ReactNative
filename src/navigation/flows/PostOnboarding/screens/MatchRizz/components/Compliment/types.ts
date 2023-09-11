import { ScrollToComponent } from '../../types';

export type Props = {
  photo: string;
  section: ScrollToComponent;
  onFocused: (component: any) => void;
  onPressSend: (message: string) => void;
};
