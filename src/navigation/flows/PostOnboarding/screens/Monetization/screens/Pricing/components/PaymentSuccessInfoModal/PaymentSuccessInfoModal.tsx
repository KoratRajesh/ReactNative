import { View, Pressable } from 'react-native';
import type { MetaInfoProps, Props } from './types';
import {
  CrossIcon,
  PlusWithBgIcon,
  PrimaryButton,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { PurchasableGroupTypes } from '@types';

const ICON_MAP = {
  BOOST_PROFILE: require('@images/common/boost.webp'),
  COMPLIMENT: require('@images/common/compliment.webp'),
  SUPERLIKE: require('@images/common/supervibe-s.webp'),
  POKE: require('@images/common/poke.webp'),
  SHORTCUT_PROFILE: require('@images/common/shortcut.webp'),
  SUBSCRIPTION: require('@images/common/premium.webp'),
  TWO_X_MEMES: require('@images/common/two-x-meme.webp'),
  AI_MESSAGE: require('@images/common/schmooze-ai.webp'),
  READ_RECEIPT: require('@images/common/read-receipt-icon.webp'),
};
const metaData: Partial<Record<PurchasableGroupTypes, MetaInfoProps>> = {
  BOOST_PROFILE: {
    images: [ICON_MAP['BOOST_PROFILE']],
    title: `You bought Profile Boost`,
    message: `You can activate it anytime from the profile page.`,
  },
  POKE: {
    images: [ICON_MAP['POKE']],
    title: ``,
    message: ``,
  },
  READ_RECEIPT: {
    images: [ICON_MAP['READ_RECEIPT']],
    title: `You bought Read receipts`,
    message: `Activate Read Receipts to know when your messages are seen`,
  },
  CMB__SCP_BSP: {
    images: [ICON_MAP['SHORTCUT_PROFILE'], ICON_MAP['BOOST_PROFILE']],
    title: `You bought Rocket package`,
    message: `React to profiles from Shortcut, then boost for best results.`,
  },
  AI_PROFILE_ASSISTANT: {
    images: [ICON_MAP['SHORTCUT_PROFILE'], ICON_MAP['AI_MESSAGE']],
    title: `You bought AI for profile for lifetime `,
    message: `You can use this for picking your photos & writing prompts`,
  },
};

const PaymentSuccessInfoModal = ({
  onClose,
  title,
  message,
  groupType,
  balance,
  footerButtonTitle,
  onPressFooterButton,
}: Props) => {
  const info = groupType ? metaData[groupType] : undefined;
  const header = title ?? info?.title;
  const infoText = message ?? info?.message;
  const iconList = info?.images ?? [];

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View
        style={[
          styles.innerWrapper,
          { paddingBottom: footerButtonTitle ? 20 : 28 },
        ]}
      >
        <Pressable style={styles.closeButton} onPress={onClose}>
          <CrossIcon color={colors.typography.onyx} size={24} />
        </Pressable>
        <View style={styles.infoWrap}>
          <View style={styles.topInfoWrap}>
            <View style={styles.iconGroup}>
              {iconList.map((src, index) => (
                <View key={index} style={styles.iconListWrap}>
                  <FastImage source={src} style={styles.image} />
                  {index < iconList.length - 1 && (
                    <View style={styles.plusWrapper}>
                      <PlusWithBgIcon size={32} stroke={1.2} />
                    </View>
                  )}
                </View>
              ))}
            </View>
            {balance && balance > 0 ? (
              <View style={styles.balanceInfoView}>
                <StyledText>{`${balance} Left`}</StyledText>
              </View>
            ) : null}
          </View>
          <View style={styles.textGroup}>
            {header ? (
              <StyledText style={styles.title} variant="h3">
                {header}
              </StyledText>
            ) : null}
            {infoText ? (
              <StyledText style={styles.message}>{infoText}</StyledText>
            ) : null}
          </View>
        </View>
        {footerButtonTitle ? (
          <View style={styles.footerButton}>
            <PrimaryButton
              label={footerButtonTitle}
              onPress={onPressFooterButton}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
};

export default PaymentSuccessInfoModal;
