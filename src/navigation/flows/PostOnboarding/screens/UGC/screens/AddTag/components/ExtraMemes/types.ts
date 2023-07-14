import { State } from '../../hooks';

export type Props = {
  data: State[];
  setCurrentMeme: (meme: State) => void;
  currentKey: string;
  onAddPress: () => void;
};
