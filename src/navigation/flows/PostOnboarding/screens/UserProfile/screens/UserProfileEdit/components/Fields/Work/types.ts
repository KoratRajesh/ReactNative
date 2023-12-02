export interface BottomSheetContentProps {
  initialValue?: string;
  onSave: (work: string) => void;
}

export type Props = {
  onLayout: (offset: number) => void;
};
