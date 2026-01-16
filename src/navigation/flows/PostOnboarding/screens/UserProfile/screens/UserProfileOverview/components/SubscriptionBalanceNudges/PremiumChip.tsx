import { Pressable, View } from 'react-native';
import React from 'react';
import FastImage from '@d11/react-native-fast-image';
import { ForwardIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { PremiumChipProps } from './types';
import styles from './styles';
import { SUBSCRIPTION_CONFIG } from './constants';

const PremiumChip = ({ onPress, premiumType }: PremiumChipProps) => {
  const { icon, title } = SUBSCRIPTION_CONFIG[premiumType ?? 'SUBSCRIPTION'];
  return (
    <Pressable style={styles.premiumChipWrap} onPress={onPress}>
      <FastImage
        resizeMode="contain"
        source={icon}
        style={styles.premiumImage}
      />
      <View style={styles.premiumChip}>
        <StyledText style={styles.premiumText}>{title}</StyledText>
        <ForwardIcon
          color={colors.primary.yaleBlue}
          size={14}
          strokeWidth={2}
        />
      </View>
    </Pressable>
  );
};

export default React.memo(PremiumChip);
