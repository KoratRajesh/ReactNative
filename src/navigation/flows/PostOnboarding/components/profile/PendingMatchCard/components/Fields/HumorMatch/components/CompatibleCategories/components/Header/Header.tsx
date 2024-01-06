import { StyledText } from '@components';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { Props } from './types';

const Header = ({ title, variant = 'lg' }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/UGCFlow/leaves.webp')}
        style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
      />
      <StyledText
        numberOfLines={3}
        style={styles.text}
        variant={variant == 'sm' ? 'b2-m' : 'b-ultra'}
      >
        {title}
      </StyledText>
      <FastImage
        source={require('@images/UGCFlow/leaves.webp')}
        style={styles.leaves}
      />
    </View>
  );
};

export default Header;
