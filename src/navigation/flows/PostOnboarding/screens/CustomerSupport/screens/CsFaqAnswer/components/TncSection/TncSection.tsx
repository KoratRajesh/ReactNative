import { Linking, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from '../FaqCta/styles';
import { useAppAssets } from '@hooks';

const TncSection = () => {
  const { data: assets } = useAppAssets({
    select: (data) => ({
      tnc: data.meta.tnc,
    }),
  });
  const onPressTnc = () => {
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
        Invite friends to Schmooze
      </StyledText>
      <ArrowIcon color={colors.primary.yaleBlue} />
    </Pressable>
  );
};

export default TncSection;
