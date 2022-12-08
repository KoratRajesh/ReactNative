export interface Props {
  isEnabled: boolean;
  title: string;
  description: string;
  onChange?: (isEnabled: boolean) => Promise<void>;
}
