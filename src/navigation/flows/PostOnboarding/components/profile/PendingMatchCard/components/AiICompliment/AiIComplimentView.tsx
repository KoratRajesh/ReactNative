import { Show, StyledText } from '@components';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { Pressable } from 'react-native';
import { Props } from './types';
import remoteConfig from '@react-native-firebase/remote-config';
import styles from './styles';
import { useRef } from 'react';

const AiIComplimentView = ({ onPressTryNow, name, gender }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  const pronouns =
    gender === 'Non-Binary' ? 'them' : gender === 'Female' ? 'her' : 'him';
  const userType = remoteConfig().getString('ai_compliment_variant') || 'A';
  const isVersionA = userType === 'A';
  const impressText = isVersionA
    ? `Take Schmooze AI’s help to impress ${pronouns}`
    : `Want to impress ${name}, but don’t know what to say?`;
  const title = isVersionA
    ? `Use FREE AI Compliment`
    : `Get AI’s help to compliment  `;

  return (
    <Pressable style={styles.wrapper} onPress={onPressTryNow}>
      <FastImage
        source={require('@images/match-recommendation-screen/ai-compliment-bg.webp')}
        style={styles.bgImage}
      />
      <StyledText style={styles.titleText} variant="h4">
        {title}
      </StyledText>
      <AnimatedLottieView
        ref={lottieRef}
        autoPlay
        cacheComposition
        loop
        source={require('@assets/lottie/match-recommendation/ai-compliment.json')}
        style={styles.container}
      />
      <StyledText style={styles.whiteText} variant="b2-m">
        {impressText}
      </StyledText>
      <Pressable style={styles.tryNowWrap} onPress={onPressTryNow}>
        <FastImage
          resizeMode="contain"
          source={require('@images/common/Thunder3D.webp')}
          style={styles.complimentIcon}
        />
        <Show
          when={isVersionA}
          fallback={
            <StyledText>
              <StyledText style={styles.whiteColorText}>Use </StyledText>
              <StyledText style={styles.title}>FREE </StyledText>
              <StyledText style={styles.whiteColorText}>
                AI Compliment
              </StyledText>
            </StyledText>
          }
        >
          <StyledText style={styles.title}>Try now</StyledText>
        </Show>
      </Pressable>
    </Pressable>
  );
};

export default AiIComplimentView;
