import { View, Pressable, Platform } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { HighlightedText, InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { useEffect, useRef } from 'react';

const PaymentFailedModal = ({
  onClose,
  // onShow,
  message = 'Payment for Rematch failed. There was an issue processing your payment.',
}: Props) => {
  const infoMessage = `If your money was debited, you will get a refund from ${
    Platform.OS === 'ios' ? 'App' : 'Play'
  } Store.`;
  const lottieRef = useRef<AnimatedLottieView>(null);
  useEffect(() => {
    lottieRef.current?.play();
  }, []);

  return (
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
          <HighlightedText
            exactMatch
            color={colors.semantics.cinnamonRed}
            coloredWords={['Rematch']}
            normalColor={colors.typography.onyx}
            style={{ textAlign: 'center' }}
            text={message}
          />
        </View>
        <View
          style={{
            backgroundColor: colors.greenShades.gShadesGreen_10,
            padding: 8,
            gap: 8,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.greenShades.matchRecCard,
            flexDirection: 'row',
          }}
        >
          <View style={styles.infoIcon}>
            <InfoIcon color={colors.greenShades.gShadesGreen_3} size={12} />
          </View>
          <StyledText
            style={{ color: colors.greenShades.gShadesGreen_3, flex: 1 }}
            variant="c1-m"
          >
            {infoMessage}
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default PaymentFailedModal;
