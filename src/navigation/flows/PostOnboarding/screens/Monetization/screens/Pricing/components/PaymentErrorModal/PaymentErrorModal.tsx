import { View, Modal, Pressable } from 'react-native';

import { styles } from './styles';
import type { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { forwardRef } from 'react';
import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';

const PaymentErrorModal = forwardRef<AnimatedLottieView, Props>(
  ({ isModalVisible, onClose, onShow }, lottieRef) => {
    return (
      <Modal
        transparent
        animationType="fade"
        visible={isModalVisible}
        onShow={onShow}
      >
        <View style={styles.wrapper}>
          <Pressable style={styles.backgroundWrapper} onPress={onClose} />
          <View style={styles.actionView}>
            <AnimatedLottieView
              ref={lottieRef}
              autoPlay={false}
              loop={false}
              source={require('@lottie/common/error.json')}
              style={styles.lottie}
            />
            <View style={styles.textGroup}>
              <StyledText style={styles.text} variant="h3">
                Payment Failed
              </StyledText>
              <StyledText
                style={[styles.text, { color: colors.onyxBlue }]}
                variant="b1-m"
              >
                Check your internet connection and try again
              </StyledText>
            </View>
            <View style={{ width: '100%' }}>
              <BaseButton label="Retry" />
            </View>
          </View>
        </View>
      </Modal>
    );
  }
);

export default PaymentErrorModal;
