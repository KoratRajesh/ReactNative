import { titleMap } from './SectionUpdateSheet';

export type Props = {
  updateCTA: () => void;
  removeCTA: () => void;
  removeTitle?: string;
  field: keyof typeof titleMap;
};
