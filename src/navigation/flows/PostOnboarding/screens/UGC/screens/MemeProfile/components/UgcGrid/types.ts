import { UgcMeme } from '@types';
import { Animated, FlatList, RefreshControlProps } from 'react-native';
export type Item = UgcMeme;
export type RenderFooter = () => React.JSX.Element | null;

export type CommonProps = {
  data: Item[];
  renderFooter?: RenderFooter;
  refreshControl?: React.ReactElement<RefreshControlProps> | undefined;
  emptyFallback?: JSX.Element;
  handleLoadMore?: () => void;
};

export type TabSceneProps = CommonProps & {
  numCols: number;
  headerHeight: number;
  tabBarHeight: number;
  renderItem: ({
    item,
    index,
  }: {
    item: Item;
    index: number;
  }) => React.ReactElement | null;
  onGetRef: React.RefCallback<FlatList>;
  scrollY: Animated.Value;
  onScrollEndDrag: () => void;
  onMomentumScrollEnd: () => void;
  onMomentumScrollBegin: () => void;
};

export type Props = CommonProps & {
  header?: JSX.Element;
  onPressItem?: (item: Item, index: number) => void;
  selectedMemes?: Set<number>; // ids of meme selected in ugc actions screen
};
