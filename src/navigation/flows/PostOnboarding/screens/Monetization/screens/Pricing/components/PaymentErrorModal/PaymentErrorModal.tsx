import { View, Modal, Pressable } from 'react-native';

import { styles } from './styles';
import type { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { forwardRef, useEffect, useState } from 'react';
import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';

const PaymentErrorModal = forwardRef<AnimatedLottieView, Props>(
  ({ isModalVisible, onClose, onShow, errorMessage, label }, lottieRef) => {
    const [isVisible, setIsVisible] = useState(isModalVisible);
    useEffect(() => {
      setTimeout(() => {
        setIsVisible(isModalVisible);
      }, 500);
    }, [isModalVisible]);
    return (
      <Modal transparent visible={isVisible} onShow={onShow}>
        <View style={styles.wrapper}>
          <Pressable style={styles.backgroundWrapper} onPress={onClose} />
          <View style={styles.actionView}>
            <AnimatedLottieView
              ref={lottieRef}
              autoPlay={false}
              cacheComposition={false}
              loop={false}
              source={require('@lottie/common/error.json')}
              style={styles.lottie}
            />
            <View style={styles.textGroup}>
              <StyledText style={styles.text} variant="h3">
                Payment Failed
              </StyledText>
              <StyledText
                style={[styles.text, { color: colors.typography.onyx }]}
                variant="b1-m"
              >
                {errorMessage}
              </StyledText>
            </View>
            <View style={{ width: '100%' }}>
              <BaseButton label={label} onPress={onClose} />
            </View>
          </View>
        </View>
      </Modal>
    );
  }
);

export default PaymentErrorModal;
