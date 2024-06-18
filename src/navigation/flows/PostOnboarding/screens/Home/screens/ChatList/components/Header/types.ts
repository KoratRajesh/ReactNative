export interface Props<T extends string> {
  initialValue?: T;
  onChange?: (value: T) => void;
}
