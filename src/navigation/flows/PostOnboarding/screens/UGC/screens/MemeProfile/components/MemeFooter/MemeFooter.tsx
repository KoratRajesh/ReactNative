import { useMemo } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { PinIcon, StyledText, UserIcon } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { Props } from './types';

const MemeFooter = ({ item }: Props) => {
  const swipes = item.swipes as number;
  const isPinned = item.isPinned as boolean;

  const leftElement = useMemo(() => {
    if (isPinned && item.parentSection === 'profile') {
      return (
        <PinIcon
          color={colors._newColors.common.white}
          fillColor={colors._newColors.common.white}
          size={dimensions[3]}
        />
      );
    }
  }, [isPinned, item.parentSection]);

  const rightElement = useMemo(() => {
    if (item.parentSection === 'profile' && item.state === 'ACCEPTED') {
      return (
        <UserIcon
          color={colors._newColors.common.transparent}
          size={dimensions[3]}
        />
      );
    }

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
    } else if (item.state == 'LIVE') {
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
  }, [item.parentSection, item.state, swipes]);
  return (
    <View style={styles.wrapper}>
      <View style={styles.leftElement}>{leftElement}</View>
      <View style={styles.rightElement}>{rightElement}</View>
    </View>
  );
};

export default MemeFooter;
