import { SectionType } from '../../profile/PendingMatchCard/types';

export type ScrollToComponent =
  | 'povMemes'
  | 'photoDump'
  | 'prompts'
  | 'watchList'
  | 'artists';

export type Props = {
  section: SectionType;
  closeModal: () => void;
  index: number;
};

export type ComplimentGetter = {
  name: string;
  index: number;
  section: SectionType | '';
};
