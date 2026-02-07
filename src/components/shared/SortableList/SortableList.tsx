import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { DraggableItem } from './components';
import { MARGIN } from './config';
import { Props } from './types';
import { Dimensions } from 'react-native';

const List = ({
  children,
  isEditingEnabled,
  onDragEnd,
  positions,
  onActivated,
  cardAspectRatio = 1,
  cardInRow = 2,
  horizontalPadding = 0,
  gap = MARGIN,
  width,
  keyboardShouldPersistTaps = 'handled',
}: Props) => {
  const scrollY = useSharedValue(0);
  const scrollView = useAnimatedRef<Animated.ScrollView>();

  const onScroll = useAnimatedScrollHandler({
    onScroll: ({ contentOffset: { y } }) => {
      scrollY.value = y;
    },
  });

  const screenWidth = width ?? Dimensions.get('window').width;
  const availableWidth =
    screenWidth - horizontalPadding * 2 - gap * (cardInRow - 1);
  const SIZE = availableWidth / cardInRow;
  const cardHeight = SIZE / cardAspectRatio;
  const rows = Math.ceil(children.length / cardInRow);
  const totalHeight = rows * cardHeight + (rows - 1) * gap;

  return (
    <Animated.ScrollView
      ref={scrollView}
      bounces={false}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        height: totalHeight,
      }}
      onScroll={onScroll}
    >
      {children.map((child) => {
        const isItemEditingEnabled =
          isEditingEnabled && !child.props.id?.includes('placeholder-');
        return (
          <DraggableItem
            key={child.props.id}
            cardAspectRatio={cardAspectRatio}
            cardInRow={cardInRow}
            gap={gap}
            horizontalPadding={horizontalPadding}
            id={child.props.id}
            isEditingEnabled={isItemEditingEnabled}
            positions={positions}
            scrollView={scrollView}
            scrollY={scrollY}
            width={width}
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
