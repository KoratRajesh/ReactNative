export type CircularTimerProps = {
  onClose?: () => void;
  onTimeout?: () => void;
  seconds: number;
};
