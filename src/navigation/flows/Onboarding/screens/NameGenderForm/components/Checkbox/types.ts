import { JSX } from 'react';

export type Props = {
  onPress: () => void;
  isSelected: boolean;
  icon: JSX.Element;
};
