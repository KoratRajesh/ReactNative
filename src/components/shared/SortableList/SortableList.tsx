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
}: Props) => {
  const scrollY = useSharedValue(0);
  const scrollView = useAnimatedRef<Animated.ScrollView>();

  const onScroll = useAnimatedScrollHandler({
    onScroll: ({ contentOffset: { y } }) => {
      scrollY.value = y;
    },
  });

  const SIZE = Dimensions.get('window').width / cardInRow - MARGIN;
  const cardHeight = SIZE / cardAspectRatio;
  const totalHeight = Math.ceil(children.length / cardInRow) * cardHeight;

  return (
    <Animated.ScrollView
      ref={scrollView}
      bounces={false}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        height: totalHeight,
      }}
      onScroll={onScroll}
    >
      {children.map((child) => {
        return (
          <DraggableItem
            key={child.props.id}
            cardAspectRatio={cardAspectRatio}
            cardInRow={cardInRow}
            id={child.props.id}
            positions={positions}
            scrollView={scrollView}
            scrollY={scrollY}
            isEditingEnabled={
              isEditingEnabled
                ? child.props.id?.includes('placeholder-')
                  ? false
                  : true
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
