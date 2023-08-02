import { BaseSectionProps } from '../../types';

export type PovMemes = {
  contentUrl: string;
  postId: number;
  prompt: string;
};
export type Props = BaseSectionProps & {
  povMemes: PovMemes[];
};
