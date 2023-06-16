export interface Props<T extends string> {
  initialValue?: T;
  options: readonly T[];
  onChange?: (value: T) => void;
}
