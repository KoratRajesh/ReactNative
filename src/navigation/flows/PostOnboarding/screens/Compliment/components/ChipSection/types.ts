import { ComplimentItemData } from '@hooks';
import { SectionType } from '../../types';

export type Props = {
  complimentableSections: Map<SectionType, ComplimentItemData>;
};

export type itemProps = {
  item: [SectionType, ComplimentItemData];
  index: number;
};
