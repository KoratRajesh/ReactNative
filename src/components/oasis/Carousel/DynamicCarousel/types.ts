export type Props = {
  paginationEnabled?: boolean;
  imageHeight: number;
  imageWidth: number;
  loop?: boolean;
  data: string[];
  modalTitle?: string;
  variant?: 'shadow' | 'normal';
  renderItem: ({ item, index }) => JSX.Element;
  onScrollStart?: () => void;
  onSnapToItem?: (index: number) => void;
};
