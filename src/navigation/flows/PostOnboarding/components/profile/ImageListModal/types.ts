export interface Props {
  imageList: string[];
  isVisible: boolean;
  title: string;
  visibleTileIndex?: number;
  onClose: () => void;
}
