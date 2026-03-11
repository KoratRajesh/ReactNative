export type Props = {
  onAdd: (item: string) => void;
  hometown?: string;
  showFallbackUI?: boolean;
  onFocus?: () => void;
};
