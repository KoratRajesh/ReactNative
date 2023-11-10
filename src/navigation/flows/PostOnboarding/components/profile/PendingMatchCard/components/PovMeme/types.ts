export type Props = {
  item: string;
  index: number;
  povDetails: string[];
  currentIndex: number;
  variant: string;
  matchID: string;
  onPressNext: (index: number) => void;
  onPressPrev: () => void;
};
