import { CrossIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const FirstMatchTip = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.leftImageWrapper}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/bulb-with-sparkles.webp')}
          style={{ width: 20, height: 24 }}
        />
      </View>
      <StyledText style={{ flex: 1 }} variant="b2-m">
        If you Schmooze ‘em back, it’s a match! Tap the photo to see their
        profile 🙂
      </StyledText>
      <View style={styles.crossIcon}>
        <CrossIcon color={colors.black} size={dimensions[7]} />
      </View>
    </View>
  );
};

export default FirstMatchTip;
