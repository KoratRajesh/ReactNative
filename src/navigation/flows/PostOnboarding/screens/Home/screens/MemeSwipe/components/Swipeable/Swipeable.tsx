// // import { Dimensions } from 'react-native';
// import { GestureDetector, Gesture } from 'react-native-gesture-handler';
// import Animated from 'react-native-reanimated';

// import { CardOffsetProvider } from '../../providers';

// import {
//   useCardStyle,
//   useCardSwipeGesture,
//   useCardSwipeStyle,
//   useCardDoubleTapStyle,
// } from '../../hooks';

// import styles from './styles';

// import type { Props } from './types';

// // const SCREEN_WIDTH = Dimensions.get('screen').width;

// const Swipeable = ({
//   children,
//   position,
//   totalCards,
//   xCutoff,
//   yCutoff,
//   onSwipe,
//   isRelateDisabled,
//   isEnabled = true,
// }: Props) => {
//   const wrapperStyle = useCardStyle({ position, totalCards });
//   const {
//     swipeGesture,
//     translationX,
//     translationY,
//     doubleTapGesture,
//     doubleTapOffsetY,
//     doubleTapOpacity,
//   } = useCardSwipeGesture({
//     onSwipe,
//     xCutoff,
//     yCutoff,
//     isEnabled,
//     isRelateDisabled,
//   });

//   const onHorizontalThresholdReached = () => {
//     console.log('onHorizontalThresholdReached');
//   };
//   const onVerticalSwipe = () => {
//     console.log('onVerticalSwipe');
//   };

//   const cardSwipeStyle = useCardSwipeStyle({
//     translationX,
//     translationY,
//     onHorizontalThresholdReached,
//     onVerticalSwipe,
//   });

//   const superLikeDoubleTapStyle = useCardDoubleTapStyle({
//     doubleTapOffsetY,
//   });

//   const gesture = Gesture.Exclusive(swipeGesture, doubleTapGesture);

//   return (
//     <GestureDetector gesture={gesture}>
//       <Animated.View
//         style={[
//           styles.wrapper,
//           superLikeDoubleTapStyle,
//           cardSwipeStyle,
//           wrapperStyle,
//         ]}
//       >
//         <CardOffsetProvider
//           doubleTapOffsetY={doubleTapOffsetY}
//           doubleTapOpacity={doubleTapOpacity}
//           offsetX={translationX}
//           offsetY={translationY}
//         >
//           {children}
//         </CardOffsetProvider>
//       </Animated.View>
//     </GestureDetector>
//   );
// };

// export default Swipeable;

import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { CardOffsetProvider } from '../../providers';
import {
  useCardStyle,
  useCardSwipeGesture,
  useCardSwipeStyle,
  useCardDoubleTapStyle,
} from '../../hooks';
import styles from './styles';
import type { Props } from './types';

const Swipeable = ({
  children,
  position,
  totalCards,
  xCutoff,
  yCutoff,
  onSwipe,
  isRelateDisabled,
  isEnabled = true,
}: Props) => {
  const wrapperStyle = useCardStyle({ position, totalCards });
  const {
    swipeGesture,
    translationX,
    translationY,
    doubleTapGesture,
    doubleTapOffsetY,
    doubleTapOpacity,
  } = useCardSwipeGesture({
    onSwipe,
    xCutoff,
    yCutoff,
    isEnabled,
    isRelateDisabled,
  });

  const isHorizontalSwipe = useSharedValue(false);
  const isInsideSwipUp = useSharedValue(false);

  const cardSwipeStyle = useCardSwipeStyle({
    translationX,
    translationY,
  });

  const superLikeDoubleTapStyle = useCardDoubleTapStyle({
    doubleTapOffsetY,
  });

  //Vertical Swipe Inside Card
  const innerSwipeGesture = Gesture.Pan().onUpdate((event) => {
    if (!isHorizontalSwipe.value) {
      isInsideSwipUp.value = event.translationY < 0 ? true : false;
    }
  });
  const combinedGesture = Gesture.Simultaneous(swipeGesture, innerSwipeGesture);
  const gesture = Gesture.Exclusive(combinedGesture, doubleTapGesture);

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.wrapper,
          superLikeDoubleTapStyle,
          cardSwipeStyle,
          wrapperStyle,
        ]}
      >
        {/* Inner Gesture for Vertical Swipe */}
        <GestureDetector gesture={innerSwipeGesture}>
          <CardOffsetProvider
            doubleTapOffsetY={doubleTapOffsetY}
            doubleTapOpacity={doubleTapOpacity}
            isInsideSwipUp={isInsideSwipUp}
            offsetX={translationX}
            offsetY={translationY}
          >
            {children}
          </CardOffsetProvider>
        </GestureDetector>
      </Animated.View>
    </GestureDetector>
  );
};

export default Swipeable;
