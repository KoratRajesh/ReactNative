import { SectionType } from '@api/v1';

export interface Props {
  onClear: () => void;
  section: SectionType;
  mediaUrl?: string;
}
