export type Props = {
  ids: number[];
  isVisible: boolean;
  isLoading: boolean;
  onClose: () => void;
  deleteMeme: () => void;
  textKey: string;
  onCancel?: () => void;
};
