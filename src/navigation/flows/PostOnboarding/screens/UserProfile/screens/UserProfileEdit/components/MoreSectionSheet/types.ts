import { JSX } from 'react';
import { titleMap } from './MoreSectionSheet';

export type Props = {
  field: keyof typeof titleMap;
  onPress: (label: string) => void;
  isLoading: boolean;
  initialData?: string;
  title?: string;
  subtitle?: string;
  icon?: JSX.Element;
};
