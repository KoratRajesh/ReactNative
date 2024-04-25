import { Dimensions, Platform, View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { useRef, useState } from 'react';
import { FlatList } from 'react-native-gesture-handler';

import { BaseButton, BlurView, Show } from '@components';

import styles from './styles';
import { Footer, FueItem } from './components';
import { IAsset, Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const screenWidth = Dimensions.get('screen').width;

const FueWrapper = ({ assets, screen, isLoading, onSubmit }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  const flatlistRef = useRef<FlatList>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = assets.length;
  const [buttonPattern, setButtonPattern] = useState<string[]>([]);

  const onScroll = (event) => {
    const totalWidth = event.nativeEvent.layoutMeasurement.width;
    const xPosition = event.nativeEvent.contentOffset.x;
    const newIndex = Math.ceil(xPosition / totalWidth);
    if (newIndex + 1 === currentStep) return;
    setCurrentStep(newIndex + 1);
  };

  const onSubmitFtue = (action: 'cross' | 'tick') => {
    if (screen === 'match' || screen === 'meme') {
      AnalyticsManager.logEvent({
        eventType: screen == 'match' ? EventEnum.MatchFtue : EventEnum.MemeFtue,
        eventName: action == 'cross' ? 'cross press' : 'ftue_complete',
        properties: {
          stepPattern: buttonPattern,
        },
      });
    }
    onSubmit();
  };

  const changeStep = (action: 'increase' | 'decrease') => {
    if (action === 'increase') {
      if (currentStep === totalSteps) {
        if (screen === 'match' || screen === 'meme') {
          AnalyticsManager.logEvent({
            eventType:
              screen == 'match' ? EventEnum.MatchFtue : EventEnum.MemeFtue,
            eventName: 'ftue_complete',
            properties: {
              stepPattern: buttonPattern,
            },
          });
        }
        onSubmitFtue('tick');
        return;
      }
      setButtonPattern((pattern) => [...pattern, 'f']);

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
      setButtonPattern((pattern) => [...pattern, 'b']);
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
          onScrollToIndexFailed={(info) => {
            const wait = new Promise((resolve) => setTimeout(resolve, 500));
            wait.then(() => {
              flatlistRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
              });
            });
          }}
        />
      </View>
      <View style={styles.shadowWrapper}>
        <Show when={Platform.OS == 'android'}>
          <View style={{ height: 2, opacity: 0.08 }}>
            <BlurView />
          </View>
        </Show>
        <View style={styles.bottomWrapper}>
          <Show
            when={screen !== 'match'}
            fallback={
              <View style={{ width: '100%' }}>
                <BaseButton label="See Profile" onPress={onSubmit} />
              </View>
            }
          >
            <Footer
              changeStep={changeStep}
              currentStep={currentStep}
              isLoading={isLoading}
              totalSteps={totalSteps}
            />
          </Show>
        </View>
      </View>
    </>
  );
};

export default FueWrapper;
