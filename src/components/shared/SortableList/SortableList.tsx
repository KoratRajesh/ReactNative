import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { DraggableItem } from './components';
import { COL, SIZE } from './config';
import { Props } from './types';

const List = ({
  children,
  isEditingEnabled,
  onDragEnd,
  positions,
  onActivated,
}: Props) => {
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
          <DraggableItem
            key={child.props.id}
            id={child.props.id}
            positions={positions}
            scrollView={scrollView}
            scrollY={scrollY}
            isEditingEnabled={
              isEditingEnabled
                ? typeof child.props.id === 'string'
                  ? !child.props.id.includes('placeholder-')
                  : child.props.id !== 0
                : false
            }
            onActivated={onActivated}
            onDragEnd={onDragEnd}
          >
            {child}
          </DraggableItem>
        );
      })}
    </Animated.ScrollView>
  );
};

export default List;
