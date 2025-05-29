import { Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { StyledText } from '@components';
import styles from './styles';
import type { Props } from './types';

const MonetizationCard = ({ icon, title, onPress }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <FastImage resizeMode="contain" source={icon} style={styles.image} />
      <StyledText variant="b2-m">{title}</StyledText>
    </Pressable>
  );
};

export default MonetizationCard;
