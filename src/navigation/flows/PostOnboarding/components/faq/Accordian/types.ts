import { ViewStyle } from 'react-native';

export type Props = {
  title: string;
  body: string;
  screen: 'settings' | 'ugc';
  containerStyle?: ViewStyle;
  initiallyExpanded?: boolean;
};
