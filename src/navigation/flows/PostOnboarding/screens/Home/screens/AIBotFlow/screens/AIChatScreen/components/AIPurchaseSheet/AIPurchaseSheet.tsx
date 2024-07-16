import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { colors } from '@foundation';

const AIPurchaseSheet = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.textWrapper}>
        <FastImage
          source={require('@images/ai-bot-screen/gift-icon.webp')}
          style={styles.giftIcon}
        />
        <StyledText style={styles.text} variant="h3">
          Take a Moment to Recharge
        </StyledText>
        <StyledText
          style={[styles.text, { color: colors.typography.onyx }]}
        >{`We've had a great chat! How about a little something to recharge? Choose one of these gifts to keep the good vibes going`}</StyledText>
      </View>
    </View>
  );
};

export default AIPurchaseSheet;
