import { RegisteredArtist } from '@types';
import { BaseSectionProps } from '../../types';

export type Props = BaseSectionProps & {
  playlist: RegisteredArtist[];
};
