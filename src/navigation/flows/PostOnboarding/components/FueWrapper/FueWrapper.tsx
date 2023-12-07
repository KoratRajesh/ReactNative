import { Dimensions, Platform, View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlatList } from 'react-native-gesture-handler';

import {
  BlurView,
  CrossIcon,
  OutlinedText,
  Show,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';

import styles from './styles';
import { Footer, FueItem } from './components';
import { IAsset, Props } from './types';

const screenWidth = Dimensions.get('screen').width;

const FueWrapper = ({ assets, screen, isLoading, onSubmit }: Props) => {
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
        <Show
          when={screen === 'match'}
          fallback={
            <OutlinedText style={styles.welcomeText} variant="h2-pro">
              Welcome
            </OutlinedText>
          }
        >
          <View style={styles.header}>
            <TopNavIconButton
              icon={<CrossIcon size={dimensions[5]} />}
              onPress={onSubmit}
            />
            <OutlinedText variant="h2-pro">Match guide</OutlinedText>
          </View>
        </Show>
      </View>
      <View style={{ flex: 1 }}>
        <FlatList
          ref={flatlistRef}
          disableIntervalMomentum
          horizontal
          pagingEnabled
          bounces={false}
          data={assets}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }: { item: IAsset }) => (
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
      <View style={styles.shadowWrapper}>
        <Show when={Platform.OS == 'android'}>
          <View style={{ height: 2, opacity: 0.08 }}>
            <BlurView />
          </View>
        </Show>
        <View style={styles.bottomWrapper}>
          <Footer
            changeStep={changeStep}
            currentStep={currentStep}
            isLoading={isLoading}
            totalSteps={totalSteps}
          />
        </View>
      </View>
    </>
  );
};

export default FueWrapper;
