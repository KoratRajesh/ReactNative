export interface BottomSheetContentProps {
  initialValue?: string;
  onSave: (work: string) => void;
  onClose: () => void;
  isLoading: boolean;
}

export interface Props {
  onSave: () => void;
}
