import { useRef, useState } from 'react';
import { View, Dimensions } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { useSharedValue } from 'react-native-reanimated';

import { ScreenFrame, Show } from '@components';
import { Footer, PhotoGuidelines, VerificationBenefits } from './components';

import styles from './styles';
import { Props } from './types';
import Pagination from '@components/oasis/Carousel/Pagination';
import { AnalyticsManager, EventEnum } from '@managers';

const screenWidth = Dimensions.get('window').width;
const VerificationTodos = ({ navigation }: Props) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const progressValue = useSharedValue<number>(0);
  const ref = useRef<ICarouselInstance>(null);
  const snapToNext = () => {
    if (ref.current) {
      ref.current.scrollTo({ animated: true, count: 1 });
    }
  };

  const openPrivacyPolicy = async () => {
    navigation.navigate('WebView', {
      url: 'https://privacy-policy.schmooze.tech',
      showBackButton: true,
    });
  };

  const renderItem = ({ index }) => {
    return (
      <View style={styles.itemWrapper}>
        <Show fallback={<PhotoGuidelines />} when={index === 0}>
          <VerificationBenefits openPrivacyPolicy={openPrivacyPolicy} />
        </Show>
      </View>
    );
  };

  const onPressNext = () => {
    if (currentIndex == 0) {
      snapToNext();
      AnalyticsManager.logEvent({
        eventName: 'Next Button',
        eventType: EventEnum.VerificationTodos,
      });
    } else {
      AnalyticsManager.logEvent({
        eventName: 'Submit Button',
        eventType: EventEnum.VerificationTodos,
      });
      navigation.replace('PoseVerificationInstructions');
    }
  };

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/match-recommendation-screen/pov-animation-bg.webp')}
          style={styles.background}
        />
        <View style={styles.paginationContainer}>
          {[1, 2].map((i, index) => {
            return (
              <Pagination
                key={i}
                animValue={progressValue}
                index={index}
                length={2}
              />
            );
          })}
        </View>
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
          onProgressChange={(_, absoluteProgress) => {
            progressValue.value = absoluteProgress;
            if (
              ref.current &&
              (absoluteProgress > 0.5 || ref.current?.getCurrentIndex() === 0)
            ) {
              setCurrentIndex(ref.current.getCurrentIndex());
            }
          }}
        />
        <Footer index={currentIndex} onPressNext={onPressNext} />
      </View>
    </ScreenFrame>
  );
};

export default VerificationTodos;
