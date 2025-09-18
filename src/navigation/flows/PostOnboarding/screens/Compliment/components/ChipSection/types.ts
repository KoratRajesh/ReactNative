import { ComplimentItemData } from '@hooks';
import { SectionType } from '../../types';

export type Props = {
  eligibleForAiCompliment: boolean;
  userId: number;
  // complimentableSections: Map<SectionType, ComplimentItemData>;
};

export type itemProps = {
  item: [SectionType, ComplimentItemData];
  index: number;
};
