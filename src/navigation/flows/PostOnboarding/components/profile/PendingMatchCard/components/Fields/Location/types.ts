import { JSX } from 'react';

export type Props = {
  location?: string;
  variant: 'blue' | 'green';
  hometown?: string;
  showEmptyHometown?: boolean;
  onAddHometown?: () => void;
  likeSectionButton?: JSX.Element;
  onTryTravelPass?: () => void;
  userName?: string;
  isUsingTravelPass?: boolean;
  travelPassLocation?: string;
};
