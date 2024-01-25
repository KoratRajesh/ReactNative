import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, Modal, Dimensions, Animated } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { UgcMeme } from '@types';
import { Show, StyledText } from '@components';
import { useFetchInitData, useInitDataMutation } from '@hooks';

import { type Props } from './types';
import styles from './styles';

import MemeFtuModal from '../MemeFtuModal';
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
  // for the other modal showing lottie animations on how the flow works
  const [isModalVisible, setIsModalVisible] = useState(false);

  const [optionsHeight, setOptionsHeight] = useState(0);
  const [hasOptionsLoaded, setHasOptionsLoaded] = useState(false);
  const { mutate } = useInitDataMutation();
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const optionKeys = useMemo(() => {
    const commonKeys = ['select', 'settings', 'delete'];
    const memePublishSection = Math.random() > 0.5 ? 'memeverse' : 'profile';
    if (!modalProperties.meme) return commonKeys;
    if (
      modalProperties.meme.state === 'REJECTED' ||
      memePublishSection === 'memeverse'
    ) {
      return commonKeys;
    }
    if (modalProperties.meme.isPinned) {
      commonKeys.splice(1, 0, 'unpin');
    } else {
      commonKeys.splice(1, 0, 'pin');
    }
    return commonKeys;
  }, [modalProperties.meme]);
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
    };
  }, [
    modalProperties.coordinates.x,
    modalProperties.coordinates.y,
    optionsHeight,
  ]);
  const translateY = useRef(new Animated.Value(0));

  const firstTimeUgcModerationShown = useMemo(() => {
    return userAppConfig ? userAppConfig.firstTimeUgcModerationShown : false;
  }, [userAppConfig]);

  const closeAllModals = () => {
    setIsModalVisible(false);
    onClose();
    if (!firstTimeUgcModerationShown) {
      mutate({ firstTimeUgcModerationShown: true });
    }
  };
  const onLongPress = () => {
    setIsModalVisible(true);
  };

  useEffect(() => {
    if (hasOptionsLoaded) {
      optionsViewRef.current?.measure((_, __, ___, height) => {
        setOptionsHeight(height);
      });

      Animated.timing(opacity.current, {
        toValue: 1,
        duration: 200,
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

  return (
    <>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={closeAllModals} />
        <Animated.View
          style={[
            styles.innerWrapper,
            { top: memeWrapperStyles.top, left: memeWrapperStyles.left },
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
            disabled={firstTimeUgcModerationShown}
            onPressIn={onLongPress}
          >
            <UgcSingleMeme
              index={modalProperties.index}
              item={modalProperties.meme as UgcMeme}
            />
          </Pressable>
          <Show when={modalProperties.showOptions}>
            <View
              ref={optionsViewRef}
              onLayout={() => setHasOptionsLoaded(true)}
            >
              <MemeOptions
                index={modalProperties.index}
                item={modalProperties.meme as UgcMeme}
                keys={optionKeys}
                onClose={closeAllModals}
                onPressPrivacySettings={onPressPrivacySettings}
              />
            </View>
          </Show>
        </Animated.View>
        <Show when={!firstTimeUgcModerationShown}>
          <PressAndHoldNudge />
        </Show>
      </View>
      <Modal transparent visible={isModalVisible}>
        <MemeFtuModal closeAllModals={closeAllModals} />
      </Modal>
    </>
  );
};

export default MemeOptionsModal;

const PressAndHoldNudge = () => {
  return (
    <View style={styles.lottieWrapper}>
      <AnimatedLottieView
        autoPlay
        loop
        source={require('@lottie/common/long-press.json')}
        style={styles.pressLottie}
      />
      <StyledText style={styles.moreOptionsText}>
        Press & hold to see options
      </StyledText>
    </View>
  );
};
