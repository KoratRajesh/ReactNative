export type Props = {
  onAddPress?: () => Promise<void>;
  onExtraImagePress?: (index: number) => void;
  showPlusSign?: boolean;
};
