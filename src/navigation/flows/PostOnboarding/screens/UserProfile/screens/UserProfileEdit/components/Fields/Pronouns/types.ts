export interface BottomSheetContentProps {
  selectedValues: Set<string>;
  onSave: (pronouns: Set<string>) => void;
  onClose: () => void;
  isLoading: boolean;
}

export interface Props {
  // onSave: () => void;
}
