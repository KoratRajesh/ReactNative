import { ImageSource } from 'expo-image';
import { ScrollToComponent } from '../../types';

export type Props = {
  photo:
    | string
    | number
    | string[]
    | ImageSource
    | ImageSource[]
    | null
    | undefined;
  section: ScrollToComponent;
  onFocused: (component: any) => void;
  onPressSend: (message: string) => void;
};
