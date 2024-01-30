import { NewUgcMeme } from '@types';
import { Dispatch, SetStateAction } from 'react';
import { Animated, FlatList, RefreshControlProps } from 'react-native';
export type Item = NewUgcMeme;
export type RenderFooter = () => React.JSX.Element | null;

export type CommonProps = {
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
  data: NewUgcMeme[];
};

export type Props = CommonProps & {
  header?: JSX.Element;
  onPressItem?: (item: Item, index: number) => void;
  selectedMemes?: Set<number>; // ids of meme selected in ugc actions screen
  setCurrentTab?: (index: number) => void;
  tabIndex: number;
  setTabIndex: Dispatch<SetStateAction<number>>;
};
