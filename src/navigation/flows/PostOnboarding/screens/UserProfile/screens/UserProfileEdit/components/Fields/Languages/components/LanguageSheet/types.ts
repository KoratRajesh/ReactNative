export type Props = {
  onPress: (languages: string[]) => void;
  isLoading: boolean;
  initialData?: string[];
};
