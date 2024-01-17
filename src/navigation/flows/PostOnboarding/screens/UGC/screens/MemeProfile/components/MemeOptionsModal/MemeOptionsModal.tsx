import { useMemo, useState } from 'react';
import { View, Pressable, Modal, Dimensions } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { UgcMeme } from '@types';
import { Show, StyledText } from '@components';
import { useFetchInitData, useInitDataMutation } from '@hooks';

import { type Props } from './types';
import styles from './styles';

import MemeFtuModal from '../MemeFtuModal';
import MemeOptions from '../MemeOptions';
import NewMemeItem from '../NewMemeItem';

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

  const renderOptionsOnTop = modalProperties.coordinates.y > height / 2;

  const memeWrapperStyles = useMemo(() => {
    return {
      top:
        modalProperties.coordinates.y -
        (renderOptionsOnTop ? optionsHeight + gapBetweenOptionsAndMeme : 0),
      left: modalProperties.coordinates.x,
    };
  }, [modalProperties.coordinates, optionsHeight, renderOptionsOnTop]);

  const closeAllModals = () => {
    setIsModalVisible(false);
    onClose();
    mutate({ firstTimeUgcModerationShown: true });
  };
  const onLongPress = () => {
    setIsModalVisible(true);
  };

  const firstTimeUgcModerationShown = userAppConfig
    ? userAppConfig.firstTimeUgcModerationShown
    : false;

  return (
    <>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={closeAllModals} />
        <View
          style={[
            styles.innerWrapper,
            memeWrapperStyles,
            {
              flexDirection: renderOptionsOnTop ? 'column-reverse' : 'column',
              gap: gapBetweenOptionsAndMeme,
            },
          ]}
        >
          <Pressable
            disabled={firstTimeUgcModerationShown}
            onPressIn={onLongPress}
          >
            <NewMemeItem
              disablePress
              index={2}
              item={modalProperties.meme as UgcMeme}
            />
          </Pressable>
          <View
            onLayout={(e) => {
              setOptionsHeight(e.nativeEvent.layout.height);
            }}
          >
            <MemeOptions />
          </View>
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
