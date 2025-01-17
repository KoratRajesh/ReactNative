import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import { StyledText } from '@components';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { Props } from './types';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

const PersonalityInsightsIntroCard = ({ isFirst }: Props) => {
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  const onAnimationFinish = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('MemePersonalityInsights', {
      screen: 'MemePIFirstIntroScreen',
    });
  };

  return (
    <Pressable style={styles.wrapper} onPress={onAnimationFinish}>
      <FastImage
        source={require('@images/meme-personality-insights/pi_card_bg.webp')}
        style={styles.bgImage}
      />
      <View style={styles.contentWrapper}>
        <StyledText style={styles.title} variant="b-ultra">
          Meme science at work, decoding your personality...
        </StyledText>
        <AnimatedLottieView
          autoPlay={isFirst}
          cacheComposition={false}
          loop={false}
          source={require('@lottie/personality-insights/countdown.json')}
          style={styles.lottie}
          onAnimationFinish={onAnimationFinish}
        />
      </View>
    </Pressable>
  );
};

export default PersonalityInsightsIntroCard;
