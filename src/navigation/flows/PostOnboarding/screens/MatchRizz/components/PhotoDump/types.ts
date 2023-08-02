import { BaseSectionProps } from '../../types';

export type Props = BaseSectionProps & {
  photos: {
    photoUrl: string;
    userMediaId: number;
    mediaType: string;
  }[];
};
