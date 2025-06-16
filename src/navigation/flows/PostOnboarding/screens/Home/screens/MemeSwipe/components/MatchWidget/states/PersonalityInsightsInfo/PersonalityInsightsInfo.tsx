import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';

const PersonalityInsightsInfo = () => {
  return (
    //TODO: confirm color
    <View style={styles.wrapper}>
      <StyledText style={styles.title} variant="b2-m">
        See your schmooze insight here
      </StyledText>
      <FastImage
        source={require('@images/common/dustbin.webp')}
        style={styles.dustbin}
      />
    </View>
  );
};

export default PersonalityInsightsInfo;
