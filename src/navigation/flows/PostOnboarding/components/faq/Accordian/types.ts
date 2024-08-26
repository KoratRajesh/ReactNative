import { ViewStyle } from 'react-native';

export type Props = {
  title: string;
  screen: 'settings' | 'ugc';
  containerStyle?: ViewStyle;
  initiallyExpanded?: boolean;
  children: JSX.Element;
};
