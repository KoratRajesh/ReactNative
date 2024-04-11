import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const PremiumCard = () => {
  return (
    <LinearGradient colors={['#0A575C', '#032022']} style={styles.card}>
      <StyledText style={styles.cardTitle} variant="b1-m">
        Best exclusive features
      </StyledText>
      <View style={styles.consumablesWrapper}>
        <View style={styles.consumablesView}>
          <View style={styles.consumable}>
            <FastImage
              source={require('@images/common/YellowStar.webp')}
              style={styles.icon}
            />
            <StyledText style={styles.consumableTitle} variant="b2-m">
              5 Supervibes per week
            </StyledText>
          </View>
          <View style={styles.consumable}>
            <FastImage
              source={require('@images/common/Thunder3D.webp')}
              style={styles.icon}
            />
            <StyledText style={styles.consumableTitle} variant="b2-m">
              5 Compliments per week
            </StyledText>
          </View>
        </View>
        <LinearGradient
          colors={['#1D5558', 'rgba(29, 85, 88, 0.22)']}
          style={styles.extraMemes}
        >
          <FastImage
            source={require('@images/user-profile/2xMeme.webp')}
            style={styles.icon}
          />
          <StyledText style={styles.consumableTitle} variant="b2-m">
            2x Memes everyday
          </StyledText>
        </LinearGradient>
      </View>
    </LinearGradient>
  );
};

export default PremiumCard;
