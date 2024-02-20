import { useRef, useState } from 'react';
import { View, Dimensions } from 'react-native';
import FastImage from 'react-native-fast-image';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useSharedValue } from 'react-native-reanimated';

import { ScreenFrame, Show } from '@components';
import { Footer, PhotoGuidelines, VerificationBenefits } from './components';

import styles from './styles';

const screenWidth = Dimensions.get('window').width;
const VerificationTodos = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const progressValue = useSharedValue<number>(0);
  const ref = useRef<ICarouselInstance>(null);

  const renderItem = ({ index }) => {
    return (
      <View
        style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 20 }}
      >
        <Show fallback={<PhotoGuidelines />} when={index === 0}>
          <VerificationBenefits />
        </Show>
      </View>
    );
  };

  const onPressNext = () => {
    if (currentIndex == 0) {
      if (ref.current) {
        ref.current.scrollTo({ animated: true, count: 1 });
      }
    } else {
      // aage badho
    }
  };

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/match-recommendation-screen/pov-animation-bg.webp')}
          style={styles.background}
        />
        <Carousel
          ref={ref}
          pagingEnabled
          data={[1, 2]}
          loop={false}
          renderItem={renderItem}
          testID={'xxx'}
          vertical={false}
          width={screenWidth}
          panGestureHandlerProps={{
            activeOffsetX: [-10, 10],
          }}
          onSnapToItem={(index) => setCurrentIndex(index)}
          onProgressChange={(_, absoluteProgress) =>
            (progressValue.value = absoluteProgress)
          }
        />
        <Footer onPressNext={onPressNext} />
      </View>
    </ScreenFrame>
  );
};

export default VerificationTodos;
