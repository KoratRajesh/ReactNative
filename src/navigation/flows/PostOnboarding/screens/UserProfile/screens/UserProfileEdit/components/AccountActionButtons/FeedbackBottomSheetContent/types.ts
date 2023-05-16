export interface Props {
  onBackPress: () => void;
  onSubmit: (reason: string) => Promise<void>;
}
