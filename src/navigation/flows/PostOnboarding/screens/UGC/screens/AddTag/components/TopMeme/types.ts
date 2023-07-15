import { State } from '../../hooks';

export type CrossButtonProps = {
  onPress: () => void;
};

export type Props = {
  currentMeme: State;
  currentIndex: number;
  totalMemes: number;
  onPressRemove: () => void;
  onImagePress: () => void;
};
