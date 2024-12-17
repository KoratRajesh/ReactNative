import FastImage from 'react-native-fast-image';
import { View } from 'react-native';

import { StyledText } from '@components';
import styles from './styles';
const MoreMatchesCard = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.lockWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/schmoozed-you-matches-screen/lock.webp')}
          style={styles.lock}
        />
      </View>
      <View style={styles.textView}>
        <StyledText style={styles.text} variant="h4">
          You have more likes waiting!
        </StyledText>
        <StyledText style={[styles.text, styles.onyxText]} variant="b2-m">
          You can see the others who liked you once you respond to the above 👆🏽
          people!
        </StyledText>
      </View>
    </View>
  );
};

export default MoreMatchesCard;
