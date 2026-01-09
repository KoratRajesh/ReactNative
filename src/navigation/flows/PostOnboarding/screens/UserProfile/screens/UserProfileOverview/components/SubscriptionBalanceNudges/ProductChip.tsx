import { Pressable } from 'react-native';
import React from 'react';
import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { ProductChipProps } from './types';
import styles from './styles';

const ProductChip = ({ label, count, onPress, source }: ProductChipProps) => {
  return (
    <Pressable style={styles.productChipWrapper} onPress={onPress}>
      <FastImage
        resizeMode="contain"
        source={source}
        style={styles.productChip}
      />
      <StyledText style={styles.yaleBlueText} variant="b-ultra">
        {typeof count === 'string' ? count : count === 99999 ? '∞' : count}
      </StyledText>
      <StyledText style={styles.onyxText} variant="b2">
        {label}
      </StyledText>
    </Pressable>
  );
};

export default React.memo(ProductChip);
