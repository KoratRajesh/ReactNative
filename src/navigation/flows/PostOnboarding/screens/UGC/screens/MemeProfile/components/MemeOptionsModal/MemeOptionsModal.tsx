import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, Dimensions, Animated, Easing } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { NewUgcMeme } from '@types';
import { Show, StyledText } from '@components';
import { useInitDataMutation } from '@hooks';

import { type Props } from './types';
import styles from './styles';

import MemeOptions from '../MemeOptions';
import UgcSingleMeme from '../UgcSingleMeme';

const { height } = Dimensions.get('screen');
const gapBetweenOptionsAndMeme = 12;
const safeTopOffset = 156;
const MemeOptionsModal = ({
  modalProperties,
  onClose,
  onPressPrivacySettings,
}: Props) => {
  const { mutateAsync } = useInitDataMutation();
  // for the other modal showing lottie animations on how the flow works
  const [optionsHeight, setOptionsHeight] = useState(0);
  const [showOptions, setShowOptions] = useState(modalProperties.showOptions);
  const [hasOptionsLoaded, setHasOptionsLoaded] = useState(false);

  const optionsViewRef = useRef<View>(null);
  const opacity = useRef(new Animated.Value(0));
  const memeWrapperStyles = useMemo(() => {
    const renderOptionsOnTop = modalProperties.coordinates.y > height / 2;
    const top =
      modalProperties.coordinates.y -
      (renderOptionsOnTop ? optionsHeight + gapBetweenOptionsAndMeme : 0);

    return {
      top,
      left: modalProperties.coordinates.x,
      renderOptionsOnTop,
      width: modalProperties.coordinates.width,
    };
  }, [
    modalProperties.coordinates.width,
    modalProperties.coordinates.x,
    modalProperties.coordinates.y,
    optionsHeight,
  ]);
  const translateY = useRef(new Animated.Value(0));

  const closeAllModals = () => {
    onClose();
  };
  useEffect(() => {
    if (hasOptionsLoaded) {
      optionsViewRef.current?.measure((_, __, ___, height) => {
        setOptionsHeight(height);
      });
      Animated.timing(opacity.current, {
        toValue: 1,
        duration: 50,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    }
  }, [hasOptionsLoaded]);

  useEffect(() => {
    Animated.timing(translateY.current, {
      toValue: safeTopOffset - modalProperties.coordinates.y - 10,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [modalProperties.coordinates.y]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!modalProperties.showOptions) {
        mutateAsync({
          ugcFtueShown: true,
        });
      }
    }, 2000);
    return () => {
      clearTimeout(timeout);
    };
  }, [modalProperties.showOptions, mutateAsync]);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={closeAllModals} />
      <Animated.View
        style={[
          styles.innerWrapper,
          {
            top: memeWrapperStyles.top,
            left: memeWrapperStyles.left,
            width: memeWrapperStyles.width,
          },
          {
            flexDirection: memeWrapperStyles.renderOptionsOnTop
              ? 'column-reverse'
              : 'column',
            gap: gapBetweenOptionsAndMeme,
            opacity: opacity.current,
            transform: [
              {
                translateY:
                  modalProperties.coordinates.y < safeTopOffset
                    ? translateY.current
                    : 0,
              },
            ],
          },
        ]}
      >
        <Pressable
          onLongPress={() => {
            if (!showOptions) {
              setShowOptions(true);
            }
          }}
        >
          <UgcSingleMeme
            index={modalProperties.index}
            item={modalProperties.meme as NewUgcMeme}
          />
        </Pressable>

        <View ref={optionsViewRef} onLayout={() => setHasOptionsLoaded(true)}>
          <Show fallback={<PressAndHoldNudge />} when={showOptions}>
            <MemeOptions
              item={modalProperties.meme as NewUgcMeme}
              onClose={closeAllModals}
              onPressPrivacySettings={onPressPrivacySettings}
            />
          </Show>
        </View>
      </Animated.View>
    </View>
  );
};

export default MemeOptionsModal;

const PressAndHoldNudge = () => {
  return (
    <View style={styles.lottieWrapper}>
      <AnimatedLottieView
        autoPlay
        loop
        cacheComposition={false}
        source={require('@lottie/common/long-press.json')}
        style={styles.pressLottie}
      />
      <StyledText style={styles.moreOptionsText}>
        Press & hold to see options
      </StyledText>
    </View>
  );
};
