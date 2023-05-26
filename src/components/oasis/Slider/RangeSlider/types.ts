export interface Props {
  initialEnd: number;
  initialStart: number;
  max: number;
  min: number;
  onChange?: (start: number, end: number) => void;
}
