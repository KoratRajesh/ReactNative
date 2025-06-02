import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import styles from './styles';
import { StyledText } from '@components';

const ConsumableNudge = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.section}>
        <FastImage
          resizeMode="contain"
          source={require('@images/user-profile/SuperlikeCircle.webp')}
          style={styles.image}
        />
        <StyledText style={styles.text} variant="b2-m">
          Supervibe to be on top of their likes
        </StyledText>
      </View>
      <View style={styles.divider} />
      <View style={styles.section}>
        <FastImage
          resizeMode="contain"
          source={require('@images/user-profile/ThunderCircle.webp')}
          style={styles.image}
        />
        <StyledText style={styles.text} variant="b2-m">
          Stand out with a compliment
        </StyledText>
      </View>
    </View>
  );
};

export default ConsumableNudge;
