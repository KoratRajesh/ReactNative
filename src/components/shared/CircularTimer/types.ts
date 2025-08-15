export type CircularTimerProps = {
  onClose?: () => void;
  onTimeout?: () => void;
  seconds: number;
  crossIconColor?: string;
  progressColor?: string;
  circleFillColor?: string;
  progressBgColor?: string;
};
