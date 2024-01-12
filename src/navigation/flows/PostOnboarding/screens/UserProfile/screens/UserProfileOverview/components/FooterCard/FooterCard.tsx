import { StyledText } from '@components';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const FooterCard = () => {
  const HEADER_GRADIENT = ['#0D476E', '#042337'];

  return (
    <LinearGradient colors={HEADER_GRADIENT} style={styles.footerCard}>
      <FastImage
        source={require('@images/common/doodle-white.webp')}
        style={styles.footerDoodle}
      />
      <FastImage
        source={require('@images/phone-number-screen/doge.webp')}
        style={styles.doge}
      />
      <View>
        <StyledText style={styles.title} variant="h-ultra">
          swipe memes,
        </StyledText>
        <StyledText style={styles.title} variant="h-ultra">
          not people
        </StyledText>
        <StyledText
          style={{ color: colors.silverStoneGray, marginTop: 24 }}
          variant="b1-m"
        >
          Made with sense of humor 🇮🇳
        </StyledText>
      </View>
    </LinearGradient>
  );
};

export default FooterCard;
