export type CircularTimerProps = {
  onClose?: () => void;
  onTimeout?: () => void;
  seconds: number;
  showCrossBorder?: boolean;
  crossIconColor?: string;
  progressColor?: string;
  circleFillColor?: string;
  progressBgColor?: string;
  borderColor?: string;
  crossStrokeWidth?: number;
};
