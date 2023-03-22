import { Image, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { BellIcon, Button, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';

const ExhaustedMatchCard = () => {
  const title = "You've unlocked all matchrecs for today!";
  const description = 'Swipe memes again at 12 AM tomorrow to unlock more :)';

  return (
    <LinearGradient
      colors={[colors.black, colors.deepSeaBlue]}
      style={styles.wrapper}
    >
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="h2">
          {title}
        </StyledText>
        <View style={styles.descriptionWrapper}>
          <Image
            source={require('@images/match-recommendation-screen/confetti.webp')}
            style={styles.image}
          />
          <StyledText style={styles.description} variant="b2-m">
            {description}
          </StyledText>
        </View>
      </View>

      <Button
        colorScheme="white"
        icon={<BellIcon size={dimensions[4]} />}
        label="Notify me"
        variant="secondary"
      />
    </LinearGradient>
  );
};

export default ExhaustedMatchCard;
