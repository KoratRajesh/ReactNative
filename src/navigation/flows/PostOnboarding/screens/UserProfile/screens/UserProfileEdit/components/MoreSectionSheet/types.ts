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
  source?: 'meme_screen' | 'edit_profile' | 'schmoozed_you_screen';
};
