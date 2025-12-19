import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
} from '@components';
import React, { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import SubscriptionInfo from '../SubscriptionInfo/SubscriptionInfo';
import { InfoSheet } from '../SubscriptionInfo/components';
import { styles } from './styles';
import type { Props } from './types';

const whiteColors = [colors.common.white, colors.common.white];
const premiumColors = ['rgba(250, 242, 194, 1)', 'rgba(255, 255, 255, 1)'];

const metaData = {
  SHORTCUT_PROFILE: {
    source: require('@images/shortcut/purchase-shortcut.webp'),
    metaText: `Your Shortcut is ready, don’t miss this chance to see all profiles`,
  },
  SUPERLIKE: {
    source: require('@images/user-profile/SuperlikeCircle.webp'),
    metaText: `Really like someone? Use Supervibe to let them know :)`,
  },
  COMPLIMENT: {
    source: require('@images/user-profile/ThunderCircle.webp'),
    metaText: `Tell them why you like them before you match`,
  },
  TWO_X_MEMES: {
    source: require('@images/match-recommendation-screen/two-x-profile.webp'),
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
  POKE: {
    source: require('@images/poke/PokeWithBg.webp'),
    metaText: ``,
  },
  REMATCH: {
    source: require('@images/common/re-match.webp'),
    metaText: `You can use rematch to DM your expired matches`,
  },
  BOOST_PROFILE: {
    source: require('@images/profile-boost/profile-boost-icon.webp'),
    metaText: `You can use boost now to get more views on your profile`,
  },
  BOOST_PROFILE_1_DAY: {
    source: require('@images/profile-boost/profile-boost-icon.webp'),
    metaText: `You can use boost now to get more views on your profile`,
  },
  AI_PROFILE_ASSISTANT: {
    source: require('@images/common/schmooze-ai.webp'),
    metaText: `You can use this for picking your photos & writing prompts`,
  },
  AI_CALL_SECOND: {
    source: require('@images/call_with_gradient.webp'),
    metaText: `Have a great conversation with your favourite AI companion.`,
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
  const infoSheetRef = useRef<BottomSheetRef>(null);
  const [opacity, setOpacity] = useState(1);
  const presentSheet = () => {
    // closeModal();
    setOpacity(0);
    infoSheetRef.current?.present();
  };
  const closeModal = () => {
    onClose();
    if (onButtonPress) {
      onButtonPress();
    }
  };
  return (
    <>
      <View style={[styles.wrapper, { opacity }]}>
        <Pressable style={styles.backgroundWrapper} onPress={onClose} />
        <LinearGradient
          colors={type === 'SUBSCRIPTION' ? premiumColors : whiteColors}
          style={styles.actionView}
        >
          <FastImage
            resizeMode="contain"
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
            <SubscriptionInfo variant="normal" onPress={presentSheet} />
          </Show>
          <Show when={!!body2}>
            <View style={styles.bg2}>
              <StyledText style={styles.text} variant="b2-m">
                {body2 ?? ''}
              </StyledText>
            </View>
          </Show>
          <View style={{ width: '100%', marginTop: 8 }}>
            <BaseButton label={buttonText ?? 'Got it'} onPress={closeModal} />
          </View>
        </LinearGradient>
      </View>
      <BottomSheet ref={infoSheetRef}>
        <InfoSheet />
      </BottomSheet>
    </>
  );
};

export default React.memo(PaymentInvoiceModal);
