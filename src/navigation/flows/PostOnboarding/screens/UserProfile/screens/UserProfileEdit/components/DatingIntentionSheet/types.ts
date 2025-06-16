export type Props = {
  onPress: (label: string) => void;
  isForUpdate: boolean;
  isLoading: boolean;
  initialData?: string;
  title?: string;
};
