export interface Props {
  hasLabel?: boolean;
  initialValue?: number;
  min: number;
  max: number;
  onChange?: (value: number) => void;
  variant?: 'v1' | 'experimental';
  liveUpdate?: boolean;
}
