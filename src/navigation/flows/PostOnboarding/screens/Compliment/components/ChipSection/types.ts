import { ComplimentItemData } from '@hooks';
import { SectionType } from '@api/v1';

export type Props = {
  eligibleForAiCompliment: boolean;
  captionAdded: boolean;
  // complimentableSections: Map<SectionType, ComplimentItemData>;
};

export type itemProps = {
  item: [SectionType, ComplimentItemData];
  index: number;
};
