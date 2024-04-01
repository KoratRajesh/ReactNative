import { ReactElement } from 'react';
import Animated, {
  SharedValue,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import Item from './Item';
import { COL, Positions, SIZE } from './Config';

interface ListProps {
  children: ReactElement<{ id: string }>[];
  isEditingEnabled: boolean;
  onDragEnd: (diff: Positions) => void;
  positions: SharedValue<Positions>;
}

const List = ({
  children,
  isEditingEnabled,
  onDragEnd,
  positions,
}: ListProps) => {
  const scrollY = useSharedValue(0);
  const scrollView = useAnimatedRef<Animated.ScrollView>();

  const onScroll = useAnimatedScrollHandler({
    onScroll: ({ contentOffset: { y } }) => {
      scrollY.value = y;
    },
  });

  return (
    <Animated.ScrollView
      ref={scrollView}
      bounces={false}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        height: Math.ceil(children.length / COL) * SIZE,
      }}
      onScroll={onScroll}
    >
      {children.map((child) => {
        return (
          <Item
            key={child.props.id}
            id={child.props.id}
            isEditingEnabled={isEditingEnabled}
            positions={positions}
            scrollView={scrollView}
            scrollY={scrollY}
            onDragEnd={onDragEnd}
          >
            {child}
          </Item>
        );
      })}
    </Animated.ScrollView>
  );
};

export default List;
