import { Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import type { Props } from './types';

const FreePremiumCard = ({ uri, text, onPress }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <FastImage resizeMode="contain" source={{ uri }} style={styles.image} />
      <StyledText style={styles.text} variant="b2-m">
        {text}
      </StyledText>
      <ArrowIcon color={colors.steelBlue} />
    </Pressable>
  );
};

export default FreePremiumCard;
