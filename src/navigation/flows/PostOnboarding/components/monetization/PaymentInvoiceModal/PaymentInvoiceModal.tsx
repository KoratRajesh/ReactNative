import { View, Pressable } from 'react-native';

import { styles } from './styles';
import type { Props } from './types';
import { BaseButton, Show, StyledText } from '@components';
import { colors } from '@foundation';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import SubscriptionInfo from '../SubscriptionInfo/SubscriptionInfo';

const whiteColors = [colors.common.white, colors.common.white];
const premiumColors = ['rgba(250, 242, 194, 1)', 'rgba(255, 255, 255, 1)'];

const metaData = {
  SUPERLIKE: {
    source: require('@images/user-profile/SuperlikeCircle.webp'),
    metaText: `Really like someone? Use Supervibe to let them know :)`,
  },
  COMPLIMENT: {
    source: require('@images/user-profile/ThunderCircle.webp'),
    metaText: `Tell them why you like them before you match`,
  },
  TWO_X_MEMES: {
    source: require('@images/user-profile/2xMeme.webp'),
    metaText: `You have 1x more memes left to swipe!`,
  },
  SUBSCRIPTION: {
    source: require('@images/user-profile/PremiumCrown.webp'),
    metaText: `You’ve successfully upgraded to Schmooze premium plan! Enjoy🎉`,
  },
  READ_RECEIPT: {
    source: require('@images/common/read-receipt-icon.webp'),
    metaText: `Know when your messages have been read with Read Receipts.`,
  },
};
const PaymentInvoiceModal = ({
  onClose,
  type,
  title,
  body,
  body2,
  onButtonPress,
  buttonText,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <LinearGradient
        colors={type === 'SUBSCRIPTION' ? premiumColors : whiteColors}
        style={styles.actionView}
      >
        <FastImage
          source={type !== '' ? metaData[type].source : ''}
          style={styles.lottie}
        />
        <View style={styles.textGroup}>
          <Show when={type !== 'SUBSCRIPTION'}>
            <StyledText style={styles.text} variant="h3">
              {title}
            </StyledText>
          </Show>
          <StyledText
            style={[styles.text, { color: colors.typography.onyx }]}
            variant="b1-m"
          >
            {body ?? (type !== '' ? metaData[type].metaText : '')}
          </StyledText>
        </View>
        <Show when={type === 'SUBSCRIPTION'}>
          <SubscriptionInfo variant="normal" onPress={onClose} />
        </Show>
        <Show when={!!body2}>
          <View style={styles.bg2}>
            <StyledText style={styles.text} variant="b2-m">
              {body2 ?? ''}
            </StyledText>
          </View>
        </Show>
        <View style={{ width: '100%', marginTop: 8 }}>
          <BaseButton
            label={buttonText ?? 'Got it'}
            onPress={() => {
              onClose();
              if (onButtonPress) {
                onButtonPress();
              }
            }}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

export default PaymentInvoiceModal;
