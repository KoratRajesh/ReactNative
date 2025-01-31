import { ForwardIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { useRef } from 'react';
import { colors, dimensions } from '@foundation';
import { Props } from './types';

const PersonalityInsightsCard = ({ onTapCard }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  return (
    <Pressable style={styles.wrapper} onPress={onTapCard}>
      <AnimatedLottieView
        ref={lottieRef}
        autoPlay
        cacheComposition={false}
        loop={false}
        source={require('@assets/lottie/personality-insights/pi_with_bg.json')}
        speed={1.5}
        style={styles.piLottie}
      />
      <View style={styles.infoWrap}>
        <View style={styles.titleWrap}>
          <StyledText style={styles.title} variant="h4">
            Your personality insights
          </StyledText>
          <ForwardIcon
            color={colors.background.tidalGreen}
            size={dimensions[3]}
          />
        </View>
        <StyledText style={styles.subTitle} variant="b2-m">
          Created by Schmooze, designed for you!
        </StyledText>
      </View>
    </Pressable>
  );
};

export default PersonalityInsightsCard;
