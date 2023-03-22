export interface Props {
  hasLabel?: boolean;
  initialValue?: number;
  min: number;
  max: number;
  onChange?: (value: number) => void;
}
