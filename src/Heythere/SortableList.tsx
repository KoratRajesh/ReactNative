import { ReactElement } from 'react';
import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import Item from './Item';
import { COL, Positions, SIZE } from './Config';

interface ListProps {
  children: ReactElement<{ id: string }>[];
  editing: boolean;
  onDragEnd: (diff: Positions) => void;
}

const SortableList = ({ children, editing, onDragEnd }: ListProps) => {
  const scrollY = useSharedValue(0);
  const scrollView = useAnimatedRef<Animated.ScrollView>();
  const positions = useSharedValue<Positions>(
    Object.assign(
      {},
      ...children.map((child, index) => ({ [child.props.id]: index }))
    )
  );
  const onScroll = useAnimatedScrollHandler({
    onScroll: ({ contentOffset: { y } }) => {
      scrollY.value = y;
    },
  });
  console.log(children.length);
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
            editing={editing}
            id={child.props.id}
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

export default SortableList;
