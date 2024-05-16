import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';

const PopularChip = () => {
  return (
    <View style={styles.popularChip}>
      <FastImage
        source={require('@images/user-profile/GoldenStar.webp')}
        style={styles.goldenStar}
      />
      <StyledText
        style={{ color: colors._newColors.common.white }}
        variant="c1-m"
      >
        Popular
      </StyledText>
    </View>
  );
};
export default PopularChip;
