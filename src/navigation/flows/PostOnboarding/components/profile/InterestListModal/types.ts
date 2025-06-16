export interface Props {
  list: Array<{
    contentUrl: string;
    title: string;
  }>;
  isVisible: boolean;
  title: string;
  visibleTileIndex?: number;
  onClose: () => void;
}
