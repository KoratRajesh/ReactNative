import { Pressable, View } from 'react-native';

import { BaseButton, StyledText } from '@components';
import ModalWrapper from '@components/oasis/ModalWrapper';
import { colors } from '@foundation';
import AnimatedLottieView from 'lottie-react-native';
import { forwardRef } from 'react';
import { styles } from './styles';
import type { Props } from './types';

const PaymentPendingModal = forwardRef<AnimatedLottieView, Props>(
  ({ isModalVisible, onClose, onShow }, lottieRef) => {
    return (
      <ModalWrapper transparent visible={isModalVisible} onShow={onShow}>
        <View style={styles.wrapper}>
          <Pressable style={styles.backgroundWrapper} onPress={onClose} />
          <View style={styles.actionView}>
            <AnimatedLottieView
              ref={lottieRef}
              autoPlay={false}
              cacheComposition={false}
              loop={false}
              source={require('@lottie/common/paymentProccessing.json')}
              style={styles.lottie}
            />
            <View style={styles.textGroup}>
              <StyledText style={styles.text} variant="h3">
                Payment is processing
              </StyledText>
              <StyledText
                style={[styles.text, { color: colors.typography.onyx }]}
                variant="b1-m"
              >
                {`You transaction is currently being processed. We'll notify you about the status soon`}
              </StyledText>
            </View>
            <View style={{ width: '100%' }}>
              <BaseButton label="Okay" onPress={onClose} />
            </View>
          </View>
        </View>
      </ModalWrapper>
    );
  }
);

export default PaymentPendingModal;
