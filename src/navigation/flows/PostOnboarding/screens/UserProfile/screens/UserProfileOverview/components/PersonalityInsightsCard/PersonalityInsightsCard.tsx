import { StyledText } from '@components';
import { Pressable, View } from 'react-native';

import AnimatedLottieView from 'lottie-react-native';
import { Props } from './types';
import styles from './styles';
import { useRef } from 'react';

const PersonalityInsightsCard = ({ onTapCard }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  return (
    <Pressable style={styles.wrapper} onPress={onTapCard}>
      <AnimatedLottieView
        ref={lottieRef}
        autoPlay
        loop
        cacheComposition={false}
        source={require('@assets/lottie/personality-insights/pi_with_bg.json')}
        speed={1}
        style={styles.piLottie}
      />
      <View style={styles.infoWrap}>
        <View style={styles.titleWrap}>
          <StyledText style={styles.title} variant="h4">
            Your schmooze personality
          </StyledText>
        </View>
        <StyledText style={styles.subTitle} variant="b2-m">
          Created by Schmooze, designed JUST for you!
        </StyledText>
      </View>
    </Pressable>
  );
};

export default PersonalityInsightsCard;
