import { NewUgcMeme } from '@types';
import { Dispatch, JSX, SetStateAction } from 'react';
import { Animated, FlatList } from 'react-native';
export type Item = NewUgcMeme;
export type RenderFooter = () => React.JSX.Element | null;

export type TabSceneProps = {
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
  emptyFallback?: JSX.Element;
  tabIndex: number;

  data: NewUgcMeme[];
};

export type Props = {
  header?: JSX.Element;
  setCurrentTab?: (index: number) => void;
  tabIndex: number;
  setTabIndex: Dispatch<SetStateAction<number>>;
  renderItem: ({
    item,
    index,
  }: {
    item: Item;
    index: number;
  }) => React.ReactElement | null;
  onAddMemes?: (tab: string) => void;
};
