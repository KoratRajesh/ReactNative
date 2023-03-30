export interface Props {
  initialStart?: number;
  min: number;
  max: number;
  initialEnd?: number;
  onChange?: (start: number, end: number) => void;
}
