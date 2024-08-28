import { ViewStyle } from 'react-native';

export type Props = {
  title: string;
  screen: 'settings' | 'ugc';
  containerStyle?: ViewStyle;
  initiallyExpanded?: boolean;
  children: JSX.Element;
};

export type AccordianRef = {
  toggleAccordian: () => void;
  expandAccordian: () => void;
  collapseAccordian: () => void;
};
