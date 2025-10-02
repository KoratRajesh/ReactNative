import { View, Pressable, Platform } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import AnimatedLottieView from 'lottie-react-native';
import { CrossIcon, HighlightedText, InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { useEffect, useRef } from 'react';
import FastImage from '@d11/react-native-fast-image';

const metaData = {
  COMPLIMENT: 'Compliments',
  READ_RECEIPT: 'Read receipts',
  SUBSCRIPTION: 'Schmooze premium',
  SUPERLIKE: 'Supervibes',
  SHORTCUT_PROFILE: 'Shortcut',
  REMATCH: 'Rematch',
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
};

// const cardData = {
//   COMPLIMENT: {
//     title: 'Stand out with a compliment',
//     metaText: 'Send them a thoughtful message, even before you match :)',
//     source: require('@images/user-profile/ThunderCircle.webp'),
//   },
//   SUPERLIKE: {
//     title: 'Be at the top of their likes',
//     metaText: 'Really like someone? Use Supervibe to catch their eye',
//     source: require('@images/user-profile/SuperlikeCircle.webp'),
//   },
//   TWO_X_MEMES: {
//     title: 'Swipe 2x memes from today',
//     metaText: 'Swipe double the memes everyday till 12AM & see more profiles',
//     source: require('@images/match-recommendation-screen/two-x-profile.webp'),
//   },
//   READ_RECEIPT: {
//     title: 'Stay up to date',
//     metaText: 'Know when your messages have been read with Read Receipts.',
//     source: require('@images/common/read-receipt-icon.webp'),
//   },
//   SHORTCUT_PROFILE: {
//     title: 'Stay up to date',
//     metaText: 'Know when your messages have been read with Read Receipts.',
//     source: require('@images/common/read-receipt-icon.webp'),
//   },
// };

const PaymentInvoiceModal = ({ onClose, message, groupType }: Props) => {
  const type: string = metaData[groupType];
  const titleInfo = `Payment for ${type} failed. There was an issue processing your payment.`;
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
      <View style={styles.innerWrapper}>
        <Pressable style={styles.closeButton} onPress={onClose}>
          <CrossIcon
            color={colors.primary.yaleBlue}
            size={24}
            strokeWidth={1.6}
          />
        </Pressable>
        <View style={styles.infoWrap}>
          <FastImage
            source={require('@lottie/common/error.json')}
            style={styles.image}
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

export default PaymentInvoiceModal;
