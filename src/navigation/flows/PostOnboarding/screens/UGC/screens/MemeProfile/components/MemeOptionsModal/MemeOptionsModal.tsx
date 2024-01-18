import { useEffect, useMemo, useState } from 'react';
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
  const { mutate } = useInitDataMutation();
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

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
  }, [modalProperties.coordinates, optionsHeight]);

  const closeAllModals = () => {
    setIsModalVisible(false);
    onClose();
    mutate({ firstTimeUgcModerationShown: true });
  };
  const onLongPress = () => {
    setIsModalVisible(true);
  };

  const firstTimeUgcModerationShown = useMemo(() => {
    return userAppConfig ? userAppConfig.firstTimeUgcModerationShown : false;
  }, [userAppConfig]);

  useEffect(() => {
    console.log('MemeOptionsModal');
  }, []);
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
              onLayout={(e) => {
                setOptionsHeight(e.nativeEvent.layout.height);
              }}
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
