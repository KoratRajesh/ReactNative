export interface Props {
  hasLabel?: boolean;
  initialValue?: number;
  min: number;
  max: number;
  onChange?: (value: number) => void;
  onSlidingStart?: () => void;
  variant?: 'v1' | 'experimental';
  liveUpdate?: boolean;
  borderWidth?: number;
}
