import { View, Pressable } from 'react-native';
import { CrossIcon, HighlightedText, InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef } from 'react';
import styles from './styles';

const ShortcutPurchaseFailed = ({ onDismiss }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  const title = `Payment for Shortcut failed. There was an issue processing your payment.`;

  useEffect(() => {
    lottieRef.current?.play();
  }, []);

  //TODO: confirm for ios playstore should dynamic word
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <Pressable style={styles.closeButton} onPress={onDismiss}>
          <CrossIcon
            color={colors.primary.yaleBlue}
            size={24}
            strokeWidth={1.6}
          />
        </Pressable>
        <AnimatedLottieView
          ref={lottieRef}
          autoPlay={false}
          cacheComposition={false}
          // loop={false}
          source={require('@lottie/common/error.json')}
          style={styles.lottie}
        />
        <HighlightedText
          color={colors.semantics.cinnamonRed}
          coloredWords={['Shortcut']}
          normalColor={colors.typography.onyx}
          style={{ textAlign: 'center' }}
          text={title}
        />
        <View
          style={{
            backgroundColor: colors.greenShades.gShadesGreen_8,
            padding: 8,
            gap: 8,
            flexDirection: 'row',
            borderColor: colors.greenShades.matchRecCard,
            borderWidth: 1,
            borderRadius: 8,
          }}
        >
          <View style={{ top: 4 }}>
            <InfoIcon color={colors.typography.onyx} size={12} />
          </View>
          <StyledText style={styles.infoText}>
            If your money was debited, you will get a refund from Google Play
            Store.
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default ShortcutPurchaseFailed;
