import { StyledText } from '@components';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { Props } from './types';

const Header = ({ title, variant = 'lg' }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
        source={{
          uri: 'https://res.cloudinary.com/schmooze/image/upload/v1707744695/app-assets/leaves_fyfxxs.webp',
        }}
      />
      <StyledText
        numberOfLines={3}
        style={styles.text}
        variant={variant == 'sm' ? 'b2-m' : 'b-ultra'}
      >
        {title}
      </StyledText>
      <FastImage
        style={styles.leaves}
        source={{
          uri: 'https://res.cloudinary.com/schmooze/image/upload/v1707744695/app-assets/leaves_fyfxxs.webp',
        }}
      />
    </View>
  );
};

export default Header;
