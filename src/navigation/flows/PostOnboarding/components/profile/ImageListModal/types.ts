export interface Props {
  imageList: string[];
  isVisible: boolean;
  title: string;
  visibleTileIndex?: number;
  type?: string;
  onClose: () => void;
}
