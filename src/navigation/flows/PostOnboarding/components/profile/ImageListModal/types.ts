export interface Props {
  imageList: { uri: string; contentBlurhash?: string; caption?: string }[];
  isVisible: boolean;
  title: string;
  visibleTileIndex?: number;
  type?: string;
  onClose: () => void;
  changeIndex: boolean;
  field?: 'photodump' | 'pov' | 'bingelist';
  onIndexChange: (index: number) => void;
}

export type RenderItemProps = {
  contentUrl: string;
  type: string;
  playVideo: boolean;
};
