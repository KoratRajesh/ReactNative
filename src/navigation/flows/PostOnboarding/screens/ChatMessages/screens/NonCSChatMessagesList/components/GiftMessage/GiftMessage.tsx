import { View } from 'react-native';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { StyledText } from '@components';
import { colors } from '@foundation';
import { useAppAssets } from '@hooks';

import { Props } from './types';
import React, { useMemo } from 'react';

const GiftMessage = ({ content }: Props) => {
  const { data: floating_gift = '' } = useAppAssets({
    select: (data) => data.lotties.floating_gift,
  });
  const stringToRender = useMemo(() => {
    const words = content.trim().split(/\s+/);
    const result = words.slice(0, -1).join(' ');
    return result + ' ';
  }, [content]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <AnimatedLottieView
          autoPlay
          resizeMode="contain"
          source={{ uri: floating_gift }}
          style={styles.lottie}
        />
        <StyledText style={{ flex: 1 }} variant="b2-m">
          {stringToRender}
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
            YES!
          </StyledText>
        </StyledText>
      </View>
    </View>
  );
};

export default React.memo(GiftMessage);
