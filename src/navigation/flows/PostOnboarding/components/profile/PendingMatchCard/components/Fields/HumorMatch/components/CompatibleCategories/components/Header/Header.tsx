import { StyledText } from '@components';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { Props } from './types';
import { useAppAssets } from '@hooks';

const Header = ({ title, variant = 'lg' }: Props) => {
  const { data: leaves } = useAppAssets({
    select: (data) => data.other.leaves,
  });

  return (
    <View style={styles.wrapper}>
      <FastImage
        source={{ uri: leaves }}
        style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
      />
      <StyledText
        numberOfLines={3}
        style={styles.text}
        variant={variant == 'sm' ? 'b2-m' : 'b-ultra'}
      >
        {title}
      </StyledText>
      <FastImage source={{ uri: leaves }} style={styles.leaves} />
    </View>
  );
};

export default Header;
