import { ImageRequireSource } from 'react-native';
import { Source } from 'react-native-fast-image';

export type Props = {
  userLoginMethod: string;
  source: Source | ImageRequireSource;
  selectedPtofile: number;
  onPressContinue: () => void;
};
