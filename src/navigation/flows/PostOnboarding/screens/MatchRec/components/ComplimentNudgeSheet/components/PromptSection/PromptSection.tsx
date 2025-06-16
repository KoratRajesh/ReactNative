import { View } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';

const PromptSection = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.bulbWrapper}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/bulb-with-sparkles.webp')}
          style={styles.bulb}
        />
      </View>
      <StyledText style={styles.text} variant="b2-m">
        Compliments on bio / prompts have the highest acceptance rate.
      </StyledText>
    </View>
  );
};

export default PromptSection;
