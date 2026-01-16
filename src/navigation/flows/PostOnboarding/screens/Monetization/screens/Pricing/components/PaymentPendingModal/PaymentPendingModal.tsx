import { View, Modal, Pressable } from 'react-native';

import { styles } from './styles';
import type { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef } from 'react';
import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';

const PaymentPendingModal = ({ isModalVisible, onClose }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  useEffect(() => {
    if (isModalVisible) lottieRef.current?.play();
  }, [isModalVisible]);

  return (
    <Modal transparent visible={isModalVisible}>
      <View style={styles.wrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose} />
        <View style={styles.actionView}>
          <AnimatedLottieView
            ref={lottieRef}
            cacheComposition
            autoPlay={false}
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
    </Modal>
  );
};

export default PaymentPendingModal;
