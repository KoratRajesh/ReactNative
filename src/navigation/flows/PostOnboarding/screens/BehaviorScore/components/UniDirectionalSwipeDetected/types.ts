export interface Props {
  direction: 'right' | 'left' | 'up';
  onClose: () => void;
  onPressHowToUse: () => void;
  onPressProgress: () => void;
}
