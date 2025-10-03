import { View, Pressable } from 'react-native';
import type { MetaInfoProps, Props } from './types';
import { CrossIcon, StyledText } from '@components';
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
};
const metaData: Partial<Record<PurchasableGroupTypes, MetaInfoProps>> = {
  BOOST_PROFILE: {
    source: ICON_MAP['BOOST_PROFILE'],
    title: `You bought Profile Boost`,
    message: `You can activate it anytime from the profile page.`,
  },
};

const PaymentSuccessInfoModal = ({
  onClose,
  title,
  message,
  groupType,
}: Props) => {
  const info: MetaInfoProps = metaData[groupType];
  const header = title ?? info.title;
  const infoText = message ?? info.message;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <Pressable style={styles.closeButton} onPress={onClose}>
          <CrossIcon
            color={colors.primary.yaleBlue}
            size={28}
            strokeWidth={1.6}
          />
        </Pressable>
        <View style={styles.infoWrap}>
          <FastImage source={info.source} style={styles.image} />
          <View style={styles.textGroup}>
            <StyledText style={styles.title} variant="h3">
              {header}
            </StyledText>
            <StyledText style={styles.message}>{infoText}</StyledText>
          </View>
        </View>
      </View>
    </View>
  );
};

export default PaymentSuccessInfoModal;
