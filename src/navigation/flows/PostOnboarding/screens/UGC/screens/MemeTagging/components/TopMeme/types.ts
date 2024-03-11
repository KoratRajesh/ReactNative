import { TagMemeItemData } from '@hooks';

export type CrossButtonProps = {
  onPress: () => void;
};
export type Props = {
  crossButtonPress: () => void;
  meme: TagMemeItemData;
  identifier: number;
};
