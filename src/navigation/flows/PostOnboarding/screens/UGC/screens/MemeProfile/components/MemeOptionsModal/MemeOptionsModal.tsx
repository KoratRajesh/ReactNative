import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Pressable, Modal, Dimensions } from 'react-native';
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

const MemeOptionsModal = ({ modalProperties, onClose }: Props) => {
  // for the other modal showing lottie animations on how the flow works
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [optionsHeight, setOptionsHeight] = useState(0);
  const firstTimeRef = useRef<boolean>(true);
  const [hasOptionsLoaded, setHasOptionsLoaded] = useState(false);
  const { mutate } = useInitDataMutation();
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const optionsViewRef = useRef<View>(null);
  const memeWrapperStyles = useMemo(() => {
    const renderOptionsOnTop = modalProperties.coordinates.y > height / 2;
    const top =
      modalProperties.coordinates.y -
      (renderOptionsOnTop ? optionsHeight + gapBetweenOptionsAndMeme : 0);

    return {
      top: Math.max(157, top),
      left: modalProperties.coordinates.x,
      renderOptionsOnTop,
    };
  }, [
    modalProperties.coordinates.x,
    modalProperties.coordinates.y,
    optionsHeight,
  ]);

  const closeAllModals = () => {
    setIsModalVisible(false);
    onClose();
    mutate({ firstTimeUgcModerationShown: true });
  };
  const onLongPress = () => {
    setIsModalVisible(true);
  };

  useEffect(() => {
    if (firstTimeRef.current) {
      optionsViewRef.current?.measure((_, __, ___, height) => {
        console.log('meattttsure', height);
        setOptionsHeight(height);
      });
      // firstTimeRef.current = false;
    }
  }, [hasOptionsLoaded]);

  const firstTimeUgcModerationShown = useMemo(() => {
    return userAppConfig ? userAppConfig.firstTimeUgcModerationShown : false;
  }, [userAppConfig]);

  return (
    <>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={closeAllModals} />
        <View
          style={[
            styles.innerWrapper,
            { top: memeWrapperStyles.top, left: memeWrapperStyles.left },
            {
              flexDirection: memeWrapperStyles.renderOptionsOnTop
                ? 'column-reverse'
                : 'column',
              gap: gapBetweenOptionsAndMeme,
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
              <MemeOptions />
            </View>
          </Show>
        </View>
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
