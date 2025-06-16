export interface Props {
  isForUpdate: boolean;
  initialValue?: string;
  onSave: (school: string) => void;
  onClose: () => void;
  isLoading: boolean;
}
