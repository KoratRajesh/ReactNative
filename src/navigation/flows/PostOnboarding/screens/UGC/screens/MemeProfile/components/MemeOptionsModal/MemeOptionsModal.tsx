import { View, Pressable, Modal } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import MemeItem from '../MemeItem';

import { UgcMeme } from '@types';

import { type Props } from './types';
import styles from './styles';
import { BaseButton, Show, StyledText } from '@components';
import { useState } from 'react';
import { colors } from '@foundation';
import { useFetchInitData, useInitDataMutation } from '@hooks';

const MemeOptionsModal = ({ modalProperties, onClose }: Props) => {
  // for the other modal showing lottie animations on how the flow works
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { mutate } = useInitDataMutation();
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const memeWrapperStyles = {
    top: modalProperties.coordinates.y,
    left: modalProperties.coordinates.x,
  };

  const cLoseAllModals = () => {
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
        <Pressable style={styles.backgroundWrapper} onPress={cLoseAllModals} />
        <Pressable
          disabled={firstTimeUgcModerationShown}
          style={[styles.innerWrapper, memeWrapperStyles]}
          onPressIn={onLongPress}
        >
          <MemeItem disablePress item={modalProperties.meme as UgcMeme} />
          <Show when={!firstTimeUgcModerationShown}>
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
          </Show>
        </Pressable>
      </View>
      <Modal transparent visible={isModalVisible}>
        <View style={styles.ftuModalWrapper}>
          <View style={styles.ftuInnerWrapper}>
            <View style={styles.ftuLottieWrapper}>
              <AnimatedLottieView
                autoPlay
                loop
                source={require('@lottie/ugc/my-memes.json')}
                style={styles.ftuLottie}
              />
            </View>
            <StyledText style={{ textAlign: 'center' }}>
              Memes uploaded in{' '}
              <StyledText style={{ color: colors.steelBlue }}>
                ‘my profile’
              </StyledText>{' '}
              are visible to your matches
            </StyledText>
            <BaseButton label="Ok, got it" onPress={cLoseAllModals} />
          </View>
        </View>
      </Modal>
    </>
  );
};

export default MemeOptionsModal;
