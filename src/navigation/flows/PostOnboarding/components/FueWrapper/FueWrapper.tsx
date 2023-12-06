import { Dimensions, View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlatList } from 'react-native-gesture-handler';

import { OutlinedText } from '@components';
import { dimensions } from '@foundation';

import styles from './styles';
import { Footer, FueItem } from './components';
import { Props } from './types';

const screenWidth = Dimensions.get('screen').width;

const FueWrapper = ({ assets, title, isLoading, onSubmit }: Props) => {
  const { top } = useSafeAreaInsets();
  const lottieRef = useRef<AnimatedLottieView>(null);
  const flatlistRef = useRef<FlatList>(null);
  const wrapStyles = { paddingTop: Math.max(dimensions[12], top) };
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = assets.length;

  const onScroll = (event) => {
    const totalWidth = event.nativeEvent.layoutMeasurement.width;
    const xPosition = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(xPosition / totalWidth);
    if (newIndex + 1 === currentStep) return;
    setCurrentStep(newIndex + 1);
  };

  const changeStep = (action: 'increase' | 'decrease') => {
    if (action === 'increase') {
      if (currentStep === totalSteps) {
        onSubmit();
        return;
      }
      lottieRef.current?.pause();
      flatlistRef.current?.scrollToIndex({
        index: currentStep,
        animated: true,
      });
      setTimeout(() => {
        lottieRef.current?.play();
      }, 100);
    } else {
      if (currentStep === 1) {
        return;
      }
      lottieRef.current?.pause();
      flatlistRef.current?.scrollToIndex({
        index: currentStep - 2,
        animated: true,
      });
      setTimeout(() => {
        lottieRef.current?.play();
      }, 100);
    }
  };

  return (
    <>
      <View style={wrapStyles}>
        <OutlinedText style={styles.welcomeText} variant="h2-pro">
          {title}
        </OutlinedText>
      </View>
      <View style={{ flex: 1 }}>
        <FlatList
          ref={flatlistRef}
          disableIntervalMomentum
          horizontal
          pagingEnabled
          data={assets}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={{ width: screenWidth }}>
              <FueItem
                ref={lottieRef}
                lottie={item.lottie}
                metaText={item.metaText}
                title={item.title}
              />
            </View>
          )}
          onScroll={onScroll}
        />
      </View>
      <View style={styles.bottomWrapper}>
        <Footer
          changeStep={changeStep}
          currentStep={currentStep}
          isLoading={isLoading}
          totalSteps={totalSteps}
        />
      </View>
    </>
  );
};

export default FueWrapper;
