import { titleMap } from './SectionUpdateSheet';

export type Props = {
  updateCTA: () => void;
  removeCTA: () => void;
  field: keyof typeof titleMap;
};
