import { Linking, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from '../FaqCta/styles';
import { useAppAssets } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const TncSection = () => {
  const { data: assets } = useAppAssets({
    select: (data) => ({
      tnc: data.meta.tnc,
    }),
  });
  const onPressTnc = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'CTA: Terms of use',
    });
    Linking.openURL(assets?.tnc ?? '');
  };

  return (
    <Pressable style={styles.ctaWrapper} onPress={onPressTnc}>
      <FastImage
        resizeMode="contain"
        source={require('@images/customer-support/tnc-book.webp')}
        style={styles.ctaIcon}
      />
      <StyledText
        style={{ flex: 1, color: colors.primary.yaleBlue }}
        variant="b2-m"
      >
        Terms of use
      </StyledText>
      <ArrowIcon color={colors.primary.yaleBlue} />
    </Pressable>
  );
};

export default TncSection;
