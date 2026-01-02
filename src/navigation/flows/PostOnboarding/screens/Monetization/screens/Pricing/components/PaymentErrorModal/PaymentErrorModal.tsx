import { BaseButton, StyledText } from '@components';
import ModalWrapper from '@components/oasis/ModalWrapper';
import { colors } from '@foundation';
import AnimatedLottieView from 'lottie-react-native';
import React, { forwardRef } from 'react';
import { Pressable, View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';

const PaymentErrorModal = forwardRef<AnimatedLottieView, Props>(
  ({ isModalVisible, onClose, onShow, errorMessage, label }, lottieRef) => {
    return (
      <ModalWrapper transparent visible={isModalVisible} onShow={onShow}>
        <View style={styles.wrapper}>
          <Pressable style={styles.backgroundWrapper} onPress={onClose} />
          <View style={styles.actionView}>
            <AnimatedLottieView
              ref={lottieRef}
              cacheComposition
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
      </ModalWrapper>
    );
  }
);

export default React.memo(PaymentErrorModal);
