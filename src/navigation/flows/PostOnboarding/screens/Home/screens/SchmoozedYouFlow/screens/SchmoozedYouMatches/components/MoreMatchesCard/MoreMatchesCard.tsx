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
          {`Like someone you see 👆🏽? Schmooze 'em now before your likes refresh :)`}
        </StyledText>
        <StyledText style={[styles.text, styles.onyxText]} variant="b2-m">
          You have more likes waiting, you can see them once you respond to the
          above people!
        </StyledText>
      </View>
    </View>
  );
};

export default MoreMatchesCard;
