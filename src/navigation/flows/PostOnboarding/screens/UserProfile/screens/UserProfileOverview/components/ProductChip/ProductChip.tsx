import { Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import { StyledText } from '@components';
import styles from './styles';

const ProductChip = ({ label, onPress, source }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <FastImage
        resizeMode="contain"
        source={source}
        style={{ aspectRatio: 1, height: 16 }}
      />
      <StyledText variant="b2-m">{label}</StyledText>
    </Pressable>
  );
};

export default ProductChip;
