import * as Haptics from 'expo-haptics';
import { CrossIcon, HighlightedText, InfoIcon, StyledText } from '@components';
import { useEffect, useRef } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { colors } from '@foundation';
import AnimatedLottieView from 'lottie-react-native';
import { styles } from './styles';
import type { Props } from './types';

const metaData = {
  COMPLIMENT: 'Compliments',
  READ_RECEIPT: 'Read receipts',
  SUBSCRIPTION: 'PREMIUM LITE',
  SUPERLIKE: 'Supervibes',
  SHORTCUT_PROFILE: 'Shortcut',
  REMATCH: 'Rematch',
  BOOST_PROFILE: 'Boost',
  BOOST_PROFILE_1_DAY: 'Profile boost',
  TWO_X_MEMES: '2x profiles',
  CANDLE: 'Candle',
  CHOCOLATE: 'Chocolate',
  CROWN: 'Crown',
  NOTEBOOK: 'Notebook',
  TEA: 'Tea',
  THUGLIFE_SPECS: 'Thuglife specs',
  TISSUE_BOX: 'Tissue box',
  ROSE: 'Rose',
  AI_MESSAGE: 'Ai message',
  POKE: 'Poke',
  CMB__SCP_BSP: 'Rocket package',
  AI_PROFILE_ASSISTANT: 'AI for profile',
  AI_CALL_SECOND: 'AI call',
  TRAVEL_PASS: 'Travel pass',
  UNDO_SNOOZE: 'Undo Snooze',
  U1_AI_SEARCH_REVEAL: 'People finder',
  SUBSCRIPTION_PLUS: 'PREMIUM PRO',
  SUBSCRIPTION_VIP: 'PREMIUM MAX',
  SY_ADVANCED_FILTER: 'Advanced filters',
  SY_UNLIMITED_LIKES: 'Unlimited likes',
};

const PaymentFailedModal = ({ onClose, message, groupType }: Props) => {
  const type: string = metaData[groupType];
  const titleInfo = `Payment for ${type} failed. There was an issue processing your payment.`;
  const infoMessage = `If your money was debited, you will get a refund from ${
    Platform.OS === 'ios' ? 'App' : 'Play'
  } Store.`;
  const lottieRef = useRef<AnimatedLottieView>(null);
  useEffect(() => {
    lottieRef.current?.play();
    const timeout = setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, 1000);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <Pressable style={styles.closeButton} onPress={onClose}>
          <CrossIcon
            color={colors.primary.yaleBlue}
            size={24}
            strokeWidth={1.6}
          />
        </Pressable>
        <View style={styles.infoWrap}>
          <AnimatedLottieView
            ref={lottieRef}
            cacheComposition
            autoPlay={false}
            loop={false}
            source={require('@lottie/common/error.json')}
            style={styles.lottie}
          />
          <View style={styles.textGroup}>
            <HighlightedText
              exactMatch
              color={colors.semantics.cinnamonRed}
              coloredWords={[type]}
              normalColor={colors.typography.onyx}
              style={{ textAlign: 'center' }}
              text={message ?? titleInfo}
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
    </View>
  );
};

export default PaymentFailedModal;
