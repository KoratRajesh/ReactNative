export type Props = {
  dismissModal: () => void;
  title: string;
  price: number;
  titleHighlightedWords: string[];
  expiresIn: number;
  onTimeEnd: () => void;
};
