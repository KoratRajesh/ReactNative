import { Pressable, View } from 'react-native';
import React from 'react';
import FastImage from '@d11/react-native-fast-image';
import { Show, StyledText } from '@components';
import { PurchasableChipProps } from './types';
import styles from './styles';

const PurchasableChip = ({ option, onPress }: PurchasableChipProps) => (
  <Pressable style={styles.chipWrap} onPress={onPress}>
    {(option.images ?? []).length > 1 ? (
      <View style={styles.chipIconsWrap}>
        <FastImage
          resizeMode="cover"
          source={option.images?.[0]}
          style={styles.boostIcon1}
        />
        <FastImage
          resizeMode="contain"
          source={option.images?.[1]}
          style={styles.boostIcon2}
        />
      </View>
    ) : (
      <FastImage
        resizeMode="contain"
        source={option.icon}
        style={option.key === 'TWO_X_MEMES' ? styles.twoXicon : styles.icon}
      />
    )}
    <Show when={(option.title ?? '').length > 0}>
      <StyledText style={styles.chipTextColor} variant="h4">
        {option.title}
      </StyledText>
    </Show>
  </Pressable>
);

export default React.memo(PurchasableChip);
