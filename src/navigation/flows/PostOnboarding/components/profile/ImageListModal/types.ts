export interface Props {
  imageList: { uri: string; contentBlurhash?: string }[];
  isVisible: boolean;
  title: string;
  visibleTileIndex?: number;
  type?: string;
  onClose: () => void;
  changeIndex: boolean;
  field?: 'photodump' | 'pov' | 'bingelist';
}

export type RenderItemProps = {
  contentUrl: string;
  type: string;
  playVideo: boolean;
};
