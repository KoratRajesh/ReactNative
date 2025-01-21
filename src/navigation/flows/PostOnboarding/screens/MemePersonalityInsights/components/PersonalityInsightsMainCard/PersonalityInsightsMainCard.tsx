import { View } from 'react-native';
import styles from './styles';
import { Text, Image } from 'react-native';
import { StyledText } from '@components';
import ItsMeOrNotButton from '../ItsMeOrNotButtons';
import { LinearGradient } from 'expo-linear-gradient';

const gradientColors = ['#475A4E', '#2F3B41'];
const PersonalityInsightsMainCard = () => {
  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      {/* Card Container */}
      <View style={styles.card}>
        {/* Top-Left Icon */}
        <Image
          source={require('@images/meme-personality-insights/pi_screen_bg.webp')}
          style={styles.topIcon}
        />

        {/* Grid Background */}
        <View style={styles.backgroundOverlay}>
          {/* Main Text */}
          <Text style={styles.mainText}>
            You can get lost among shelves of a <Text>bookstore</Text>, where
            stories come alive.
          </Text>
        </View>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          <StyledText>
            ✨ Created by Schmooze, designed just for you!
          </StyledText>

          {/* Buttons */}
          <ItsMeOrNotButton />
        </View>
      </View>
    </LinearGradient>

    // <View
    //   key={card}
    //   style={{
    //     justifyContent: 'center',
    //     alignItems: 'center',
    //   }}
    // >
    //   {index === 0 ? (
    //     <View style={styles.insideWrapper}>
    //       <FastImage
    //         resizeMode="contain"
    //         source={require('@images/meme-personality-insights/pi_title.webp')}
    //         style={styles.titleImage}
    //       />
    //       <UserPhotoNAppLogoRow />
    //       <StyledText style={styles.title} variant="b-ultra">
    //         Schmooze learned a little bit about you, wanna find out?
    //       </StyledText>
    //     </View>
    //   ) : null}
    //   <StyledText variant="b1-m">{card}</StyledText>
    // </View>
  );
};

export default PersonalityInsightsMainCard;
