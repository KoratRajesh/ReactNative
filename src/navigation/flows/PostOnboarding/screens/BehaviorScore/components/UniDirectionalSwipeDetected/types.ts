export interface Props {
  direction: 'right' | 'left' | 'relate';
  oldScore: number;
  onClose: () => void;
  onPressHowToUse: () => void;
  onPressProgress: () => void;
}
