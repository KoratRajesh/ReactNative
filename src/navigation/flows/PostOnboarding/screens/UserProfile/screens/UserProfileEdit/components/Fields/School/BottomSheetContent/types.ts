export interface Props {
  initialValue?: string;
  onSave: (school: string) => void;
  onClose: () => void;
  isLoading: boolean;
}
