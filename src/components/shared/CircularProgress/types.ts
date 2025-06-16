export type CircularProgressProps = {
  percent: number;
  radius?: number;
  bgRingWidth?: number;
  progressRingWidth?: number;
  ringColor?: string;
  ringBgColor?: string;
  textFontSize?: number;
  textFontWeight?: 'normal' | 'bold';
  textFontColor?: string;
  clockwise?: boolean;
  bgColor?: string;
  startDegrees?: number;
};
