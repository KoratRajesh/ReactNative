import { ImageRequireSource } from 'react-native';
import { Source } from '@d11/react-native-fast-image';

export type IconMap = {
  icon: Source | ImageRequireSource;
  label: string;
  onPress: () => void;
}[];

export type Props = {
  onPaymentSuccess: (
    type: string,
    label: string,
    didBuySomething: boolean
  ) => void;
};
