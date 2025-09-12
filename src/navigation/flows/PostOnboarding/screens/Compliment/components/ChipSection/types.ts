import { ComplimentItemData } from '@hooks';
import { SectionType } from '../../types';

export type Props = {
  eligibleForAiCompliment: boolean;
  // complimentableSections: Map<SectionType, ComplimentItemData>;
};

export type itemProps = {
  item: [SectionType, ComplimentItemData];
  index: number;
};
