import { useMemo } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { PinIcon, StyledText, UserIcon } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { Props } from './types';

const MemeFooter = ({ item }: Props) => {
  const swipes = item.swipes as number;
  const isPinned = item.isPinned as boolean;

  const leftElement = useMemo(() => {
    if (isPinned) {
      return <PinIcon color={colors.white} fillColor={colors.white} />;
    }
  }, [isPinned]);

  const rightElement = useMemo(() => {
    if (item.state === 'REJECTED' || item.state === 'DUPLICATE') {
      return (
        <FastImage
          source={require('@images/UGCFlow/Report.webp')}
          style={styles.image}
        />
      );
    } else if (item.state === 'IN_CONTENT_MODERATION') {
      return (
        <View style={styles.memeModaration}>
          <FastImage
            source={require('@images/UGCFlow/clock-circle.webp')}
            style={styles.image}
          />
          <StyledText style={styles.memeInfoText} variant="c1-m">
            In Moderation
          </StyledText>
        </View>
      );
    } else if (item.state === 'LIVE') {
      return (
        <View style={styles.memeModaration}>
          <FastImage
            source={require('@images/UGCFlow/Eye.webp')}
            style={styles.image}
          />
          <StyledText style={styles.memeInfoText} variant="c1-m">
            {swipes}
          </StyledText>
        </View>
      );
    }
    return <UserIcon color={colors.transparent} />;
  }, [item.state, swipes]);
  return (
    <View style={styles.wrapper}>
      <View style={styles.leftElement}>{leftElement}</View>
      <View style={styles.rightElement}>{rightElement}</View>
    </View>
  );
};

export default MemeFooter;
