export type Props = {
  onAdd: (item: string) => void;
  onFocus?: () => void;
  maxHeight?: number;
  useAbsoluteDropdown?: boolean;
};
